import { Platform } from 'react-native';

/** Android already ends the page above the tab bar. On iOS the tab bar is drawn over the page. */
const HEIGHT = Platform.OS === 'ios' ? 64 : 0;

/** Room to leave at the bottom of a page, from what the phone itself draws there. */
export const tabBarInset = (bottom: number) => HEIGHT && HEIGHT + bottom;
