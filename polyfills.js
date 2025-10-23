// polyfills.js
import 'react-native-gesture-handler';

import { Platform } from 'react-native';

// حل مشکل FormData
if (Platform.OS !== 'web') {
  if (typeof global.FormData === 'undefined') {
    global.FormData = require('form-data');
  }
}

// سایر polyfill های لازم در آینده می توانند اینجا اضافه شوند