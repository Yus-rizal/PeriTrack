import { router } from 'expo-router';

/**
 * Back that always does something: pops the stack when there is a previous screen,
 * otherwise (deep link, web refresh, app reload onto this screen) goes to Home.
 */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
