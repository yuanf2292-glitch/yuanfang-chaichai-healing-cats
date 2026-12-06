/// <reference types="@open-dy/vibecoding-sdk-opencard/types/opencard" />

export default defineAppConfig({
  renderType: 'lynx',
  pages: ['pages/card/index'],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '把你家小猫，放进治愈世界',
    navigationBarTextStyle: 'black',
  },
  compileType: 'card',
  cardRenderType: 'webview',
});
