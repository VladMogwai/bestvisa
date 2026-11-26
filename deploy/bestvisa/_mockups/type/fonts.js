// The fonts we compare: free (SIL Open Font License, Google Fonts), all with a full Cyrillic.
// key: [family, Google Fonts query, heading weight, heading tracking (em), one-line note]
// Shared by the comparison page and the home mockup (?font=key switches the whole home to that font).
window.BV_FONTS = {
  flex: ['Roboto Flex', 'Roboto+Flex:opsz,wdth,wght@8..144,25..151,300..900', 800, -0.045, 'Сейчас на сайте. Вариативная: можно делать шире и уже, заголовки у нас растянуты.'],
  inter: ['Inter', 'Inter:opsz,wght@14..32,400..900', 700, -0.035, 'Ближе всего к SF Pro, которым набран stryds. Спокойная, очень читаемая, кириллица ровная.'],
  intertight: ['Inter Tight', 'Inter+Tight:wght@400..900', 700, -0.03, 'Та же Inter, но плотнее: заголовки собраннее, в строку влезает больше.'],
  golos: ['Golos Text', 'Golos+Text:wght@400..900', 700, -0.035, 'От ParaType, делалась под русские интерфейсы (Госуслуги). Кириллица родная, без «латинских» форм.'],
  onest: ['Onest', 'Onest:wght@400..900', 700, -0.035, 'Российская, мягкая и дружелюбная, круглее Inter. Хороша и в тексте, и в цифрах.'],
  wix: ['Wix Madefor Display', 'Wix+Madefor+Display:wght@400..800', 700, -0.035, 'Гротеск с характером: чуть контрастнее и живее, крупные заголовки выглядят дорого.'],
  manrope: ['Manrope', 'Manrope:wght@400..800', 800, -0.04, 'Геометричная, современная, с открытыми круглыми формами. Похожа на продуктовые сайты финтеха.'],
  geologica: ['Geologica', 'Geologica:wght@400..900', 700, -0.035, 'С острыми «срезанными» деталями: заметная, запоминается, но менее нейтральная.'],
};
