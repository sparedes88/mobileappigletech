// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  base_url: 'http://localhost:9999',
  api_url: '',
  stripe_key: 'pk_test_1oZ34jJFJPKacd1IuoFccKJu',
  redirect_url: 'http://localhost:8100',
  site_url: 'http://localhost:8100',
  // Church-specific configuration (disabled for development)
  singleChurchMode: false,
  churchId: '',
  churchName: '',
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

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
