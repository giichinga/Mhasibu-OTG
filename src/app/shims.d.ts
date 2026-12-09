declare module 'react-native-get-sms-android' {
  interface SmsAndroidStatic {
    list(filter: string, fail: (error: string) => void, success: (count: number, smsList: string) => void): void;
  }
  const SmsAndroid: SmsAndroidStatic;
  export default SmsAndroid;
}

declare module '*.jpg' {
  import type {ImageSourcePropType} from 'react-native';
  const image: ImageSourcePropType;
  export default image;
}

declare module '*.png' {
  import type {ImageSourcePropType} from 'react-native';
  const image: ImageSourcePropType;
  export default image;
}
