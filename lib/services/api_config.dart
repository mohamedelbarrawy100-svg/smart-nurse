/// Base URL configuration. For Android emulator use http://10.0.2.2:4000/api/v1.
/// For a physical phone, use your computer's LAN IP during development.
/// Production must use HTTPS.
class ApiConfig {
  static const baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:4000/api/v1',
  );
}
