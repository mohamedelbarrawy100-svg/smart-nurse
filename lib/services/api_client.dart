import 'dart:async';
import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;
import 'package:url_launcher/url_launcher.dart';

import 'api_config.dart';

class ApiClient {
  ApiClient({http.Client? client, FlutterSecureStorage? secureStorage})
      : _client = client ?? http.Client(),
        _secureStorage = secureStorage ?? const FlutterSecureStorage();

  static const _tokenKey = 'smartnurse_access_token';
  final http.Client _client;
  final FlutterSecureStorage _secureStorage;
  String? accessToken;

  Future<void> restoreSession() async {
    accessToken = await _secureStorage.read(key: _tokenKey);
  }

  Future<void> saveSessionToken(String token) async {
    accessToken = token;
    await _secureStorage.write(key: _tokenKey, value: token);
  }

  Future<void> clearSession() async {
    accessToken = null;
    await _secureStorage.delete(key: _tokenKey);
  }

  Map<String, String> get _headers => {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        if (accessToken != null) 'Authorization': 'Bearer $accessToken',
      };

  Future<Map<String, dynamic>> requestOtp(
    String phone, {
    String role = 'PATIENT',
  }) async =>
      _asMap(await post('/auth/request-otp', {'phone': phone, 'role': role}));

  Future<Map<String, dynamic>> verifyOtp(String phone, String code) async {
    final result = _asMap(await post('/auth/verify-otp', {
      'phone': phone,
      'code': code,
    }));
    final token = result['accessToken'];
    if (token is! String || token.isEmpty) {
      throw const FormatException('لم يرجع الخادم رمز جلسة صالحاً.');
    }
    await saveSessionToken(token);
    return result;
  }

  Future<Map<String, dynamic>> me() async => _asMap(await get('/me'));

  Future<List<Map<String, dynamic>>> services() async =>
      _asList(await get('/services'));

  Future<List<Map<String, dynamic>>> orders() async =>
      _asList(await get('/orders'));

  Future<Map<String, dynamic>> createOrder({
    required String serviceId,
    required String address,
    required String paymentMethod,
    DateTime? scheduledAt,
  }) async =>
      _asMap(await post('/orders', {
        'serviceId': serviceId,
        'address': address,
        'paymentMethod': paymentMethod,
        if (scheduledAt != null) 'scheduledAt': scheduledAt.toUtc().toIso8601String(),
        'supplies': <Map<String, dynamic>>[],
      }));

  Future<Map<String, dynamic>> createPaymobIntent(String orderId) async =>
      _asMap(await post('/payments/paymob/intent', {'orderId': orderId}));

  Future<Map<String, dynamic>> paymentStatus(String paymentId) async =>
      _asMap(await get('/payments/$paymentId/status'));

  Future<bool> openHostedCheckout(String checkoutUrl) async {
    final uri = Uri.tryParse(checkoutUrl);
    if (uri == null ||
        uri.scheme != 'https' ||
        uri.host != 'accept.paymob.com') {
      throw ArgumentError('رابط الدفع المستضاف غير صالح.');
    }
    return launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  Future<dynamic> get(String path) => _send('GET', path);

  Future<dynamic> post(String path, Map<String, dynamic> body) =>
      _send('POST', path, body: body);

  Future<dynamic> _send(String method, String path,
      {Map<String, dynamic>? body}) async {
    final baseUrl = ApiConfig.baseUrl.replaceFirst(RegExp(r'/+$'), '');
    final base = Uri.parse('$baseUrl/');
    final uri = base.resolve(path.startsWith('/') ? path.substring(1) : path);
    try {
      final response = method == 'GET'
          ? await _client.get(uri, headers: _headers).timeout(const Duration(seconds: 20))
          : await _client
              .post(uri, headers: _headers, body: jsonEncode(body))
              .timeout(const Duration(seconds: 20));
      return _decode(response);
    } on TimeoutException {
      throw const ApiException(0, 'انتهت مهلة الاتصال بالخادم.');
    } on http.ClientException {
      throw const ApiException(0, 'تعذر الاتصال بالخادم. تحقق من الإنترنت ورابط API.');
    }
  }

  dynamic _decode(http.Response response) {
    dynamic body;
    if (response.body.isNotEmpty) {
      try {
        body = jsonDecode(response.body);
      } on FormatException {
        body = response.body;
      }
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException(response.statusCode, body);
    }
    return body;
  }

  Map<String, dynamic> _asMap(dynamic value) {
    if (value is Map<String, dynamic>) return value;
    if (value is Map) return Map<String, dynamic>.from(value);
    throw const FormatException('استجابة الخادم ليست بالشكل المتوقع.');
  }

  List<Map<String, dynamic>> _asList(dynamic value) {
    if (value is List) {
      return value.map((item) => _asMap(item)).toList();
    }
    throw const FormatException('قائمة البيانات المستلمة غير صالحة.');
  }

  void close() => _client.close();
}

class ApiException implements Exception {
  const ApiException(this.statusCode, this.body);
  final int statusCode;
  final dynamic body;

  String get userMessage {
    final code = body is Map ? body['error']?.toString() : null;
    switch (code) {
      case 'INVALID_OTP':
        return 'رمز التحقق غير صحيح أو انتهت صلاحيته.';
      case 'ROLE_MISMATCH':
        return 'رقم الهاتف مسجل بنوع حساب مختلف.';
      case 'OTP_DELIVERY_FAILED':
        return 'تعذر إرسال رسالة التحقق حالياً.';
      case 'ORDER_NOT_FOUND':
        return 'لم يتم العثور على الطلب.';
      case 'NURSE_NOT_APPROVED':
        return 'الحساب لم يحصل على اعتماد الإدارة بعد.';
      case 'UNAUTHORIZED':
      case 'INVALID_OR_EXPIRED_TOKEN':
        return 'انتهت الجلسة. سجل الدخول مرة أخرى.';
      default:
        if (statusCode == 0) return body.toString();
        if (statusCode >= 500) return 'حدث خطأ بالخادم. حاول مرة أخرى لاحقاً.';
        return 'تعذر تنفيذ الطلب (رمز $statusCode).';
    }
  }

  @override
  String toString() => 'ApiException($statusCode, $body)';
}
