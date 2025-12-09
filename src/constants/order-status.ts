import { OrderStatus } from 'src/common/enums/order-status.enum'

export const ORDER_STATUSES = [
  {
    status: OrderStatus.IN_CHINA_WAREHOUSE,
    title: {
      ru: 'Статус отправки изменен! 🔄',
      uz: "Jo'natma statusi o'zgardi! 🔄",
    },
    body: {
      ru: 'Ваш груз прибыл на наш склад в Китае.',
      uz: 'Yuklaringiz Xitoydagi omborxonamizga yetib keldi.',
    },
  },
  {
    status: OrderStatus.READY_FOR_DEPARTURE,
    title: {
      ru: 'Статус отправки изменен! 🔄',
      uz: "Jo'natma statusi o'zgardi! 🔄",
    },
    body: {
      ru: 'Ваш груз полностью собран и готов к отправке с нашего склада в Китае.',
      uz: 'Yuklaringiz to‘liq yig‘ildi va Xitoydagi omborimizdan jo‘natishga tayyor holatga keltirildi.',
    },
  },
  {
    status: OrderStatus.TO_CHINA_BORDER,
    title: {
      ru: 'Статус отправки изменен! 🔄',
      uz: "Jo'natma statusi o'zgardi! 🔄",
    },
    body: {
      ru: 'Ваш груз отправлен к границе Китая.',
      uz: "Yuklaringiz Xitoy chegarasiga jo'natildi.",
    },
  },
  {
    status: OrderStatus.IN_TRANSIT,
    title: {
      ru: 'Статус отправки изменен! 🔄',
      uz: "Jo'natma statusi o'zgardi! 🔄",
    },
    body: {
      ru: 'Ваш груз перешел в транзитную зону.',
      uz: "Yuklaringiz tranzit zonaga o'tdi.",
    },
  },
  {
    status: OrderStatus.TO_UZB_CUSTOMS,
    title: {
      ru: 'Статус отправки изменен! 🔄',
      uz: "Jo'natma statusi o'zgardi! 🔄",
    },
    body: {
      ru: 'Ваш груз отправлен в таможенную зону Узбекистана.',
      uz: "Yuklaringiz O'zbekiston chegarasini kesib o'tdi.",
    },
  },
  {
    status: OrderStatus.IN_CUSTOMS,
    title: {
      ru: 'Статус отправки изменен! 🔄',
      uz: "Jo'natma statusi o'zgardi! 🔄",
    },
    body: {
      ru: 'Ваш груз находится в процессе таможенного оформления.',
      uz: 'Yuklaringiz bojxona rasmiylashtiruv jarayonida.',
    },
  },
  {
    status: OrderStatus.DELIVERED,
    title: {
      ru: 'Статус отправки изменен! 🔄',
      uz: "Jo'natma statusi o'zgardi! 🔄",
    },
    body: {
      ru: 'Ваш груз доставлен! Благодарим Вас за доверие и сотрудничество!',
      uz: 'Yuklaringiz yetkazildi! Ishonch va hamkorlik uchun rahmat!',
    },
  },
]
