export const environment = {
  production: true,
  base_url: 'https://iglesia-tech-api.e2api.com',
  api_url: '',
  stripe_key: 'pk_test_1oZ34jJFJPKacd1IuoFccKJu',
  redirect_url: 'https://redirect.iglesiatech.app',
  site_url: 'https://events.iglesiatech.app',
  // Church-specific configuration
  singleChurchMode: true,
  churchId: 'YOUR_CHURCH_ID_HERE', // Replace with actual church ID
  churchName: 'YOUR_CHURCH_NAME', // Replace with actual church name
  firebase: {
    apiKey: 'AIzaSyCY_XOuio1JgIW6EmUhmP7SCbUj8fXQJw0',
    authDomain: 'igletechv1.firebaseapp.com',
    projectId: 'igletechv1',
    storageBucket: 'igletechv1.firebasestorage.app',
    messagingSenderId: '656473490321',
    appId: '1:656473490321:web:0ed1496532e9c6be8ad030',
    measurementId: 'G-F6BKQ4VWQJ'
  }
};

environment.api_url = `${environment.base_url}/api/iglesiaTechApp`