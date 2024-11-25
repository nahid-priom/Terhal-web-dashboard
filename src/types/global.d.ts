// Use type safe message keys with `next-intl`
type Messages = typeof import('../locales/en/common.json');

declare interface IntlMessages extends Messages {}
