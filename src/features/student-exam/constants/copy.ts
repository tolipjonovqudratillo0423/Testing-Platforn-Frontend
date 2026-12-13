export const STUDENT_EXAM_COPY = {
  platform: {
    name: 'Al-Xorazmiy Test Platformasi',
    shortName: 'Al-Xorazmiy',
    demoModeBadge: 'DEMO REJIM',
    demoModeTooltip:
      "Mahalliy demo prototip. Taymer va javoblarni saqlash server ishtirokisiz brauzerda simulyatsiya qilinadi.",
  },
  header: {
    candidateLabel: "O'quvchi",
    paletteToggleLabel: 'Savollar xaritasi',
    themeToggleLight: "Yorug' rejimga o'tish",
    themeToggleDark: "Qorong'i rejimga o'tish",
  },
  timer: {
    ariaLabel: 'Qolgan demo vaqti',
    demoHint: 'Demo taymer (asosiy tizimda vaqt server tomonidan nazorat qilinadi)',
    expiredLabel: 'Vaqt tugadi',
  },
  saveStatus: {
    idle: 'Saqlash tayyor (demo)',
    saving: 'Saqlanmoqda...',
    saved: 'Saqlandi (demo)',
    error: 'Saqlashda xato (demo)',
    retryAction: 'Qayta urinish',
  },
  question: {
    counter: (current: number, total: number) => `${current}-savol / ${total}`,
    singleChoiceHint: "To'g'ri javobni tanlang",
    markForReview: 'Belgilab qo‘yish',
    markedForReview: 'Belgilangan',
    clearSelection: 'Tanlovni tozalash',
    unsupportedTypeTitle: 'Bu savol turi hozircha qo‘llab-quvvatlanmaydi',
    unsupportedTypeDescription:
      "Birinchi bosqichda faqat bitta javobli test savollari yoqilgan. Qolgan savol turlari keyingi bosqichlarda qo'shiladi.",
    lockedBanner:
      "Ushbu demo urinish yakunlangani sababli javoblarni o'zgartirish yopilgan.",
  },
  navigation: {
    previous: 'Oldingi',
    next: 'Keyingi',
    reviewAndSubmit: 'Yakunlash',
    openNavigator: 'Savollar',
  },
  palette: {
    title: 'Savollar xaritasi',
    progressSummary: (answered: number, total: number) =>
      `${total} tadan ${answered} ta javob berildi`,
    answeredCountLabel: 'Javob berilgan',
    unansweredCountLabel: 'Javobsiz',
    markedCountLabel: 'Belgilangan',
    filterAll: 'Barchasi',
    filterUnanswered: 'Javobsiz',
    filterMarked: 'Belgilangan',
    emptyFilter: 'Tanlangan filtr bo‘yicha savollar topilmadi.',
    legendCurrent: 'Joriy savol',
    legendAnswered: 'Javob berilgan',
    legendUnanswered: 'Javobsiz',
    legendMarked: 'Belgilangan',
    submitButton: 'Testni yakunlash',
    closePanel: 'Savollar xaritasini yopish',
    questionAriaLabel: (
      number: number,
      isCurrent: boolean,
      isAnswered: boolean,
      isMarked: boolean,
    ) => {
      const parts = [`${number}-savol`]
      if (isCurrent) parts.push('joriy')
      parts.push(isAnswered ? 'javob berilgan' : 'javobsiz')
      if (isMarked) parts.push("ko'rib chiqish uchun belgilangan")
      return parts.join(', ')
    },
  },
  submitDialog: {
    title: 'Demo testni yakunlashni tasdiqlang',
    description:
      'Ushbu mahalliy demo urinishni yakunlashdan oldin javoblar holatini tekshiring.',
    totalLabel: 'Jami savollar',
    answeredLabel: 'Javob berilgan',
    unansweredLabel: 'Javobsiz',
    markedLabel: 'Belgilangan',
    unansweredWarning: (count: number) =>
      `Sizda hali ${count} ta javobsiz savol mavjud.`,
    markedWarning: (count: number) =>
      `${count} ta savol ko‘rib chiqish uchun belgilangan.`,
    demoDisclaimerTitle: 'Mahalliy namoyish eslatmasi',
    demoDisclaimerBody:
      "Haqiqiy imtihon serverga yuborilmaydi. Tasdiqlaganingizdan so'ng javoblarni tahrirlash brauzerda bloklanadi.",
    cancelButton: 'Testga qaytish',
    confirmButton: 'Yakunlashni tasdiqlash (demo)',
    submittingButton: 'Yakunlanmoqda (demo)...',
  },
  submissionSummary: {
    titleSubmitted: 'Demo urinish yakunlandi',
    titleExpired: 'Demo vaqti tugadi',
    subtitleSubmitted:
      "Mahalliy demo urinishingiz yopildi. Quyida kiritilgan javoblar bo'yicha umumiy ma'lumot keltirilgan.",
    subtitleExpired:
      "60 daqiqalik namoyish taymeri 00:00 ga yetdi. Javoblarni tahrirlash avtomatik ravishda yopildi.",
    attemptIdLabel: 'Demo urinish ID',
    submittedAtLabel: 'Yakunlangan vaqt',
    statusLabel: 'Yakunlash holati',
    statusUserConfirmed: "O'quvchi tomonidan yakunlandi (demo)",
    statusTimeExpired: 'Vaqt tugadi (demo)',
    localNoticeTitle: 'Muhim: Faqat mahalliy namoyish',
    localNoticeBody:
      "Javoblar FastAPI serveriga yuborilmadi va rasmiy ball yoki baho hisoblanmadi.",
    reviewReadOnlyButton: "Javoblarni ko'rish (faqat o'qish)",
    resetDemoButton: 'Demo testni qayta boshlash',
    returnToSummaryButton: 'Yakuniy xulosaga qaytish',
  },
  loading: {
    title: 'Demo imtihon yuklanmoqda...',
    errorTitle: 'Demo imtihonni yuklab bo‘lmadi',
    retryButton: 'Qayta urinish',
  },
} as const
