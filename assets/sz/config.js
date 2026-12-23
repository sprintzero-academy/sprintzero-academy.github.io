/* Sprint Zero: публічні налаштування платформи. Тут немає секретів: ключ publishable призначений для браузера. */
window.SZ_CONFIG = {
  supabaseUrl: "https://wruhdwvxnrlfmvklwjkh.supabase.co",
  supabaseKey: "sb_publishable_11LERLNsEGsJG1djrm5bsQ_qsmeofUC",
  telegramChannel: "https://t.me/+XnNypcNHm3JlOWRi",
  instagram: "https://www.instagram.com/sprintzero.academy/",
  threads: "https://www.threads.com/@dlutsenko_1",
  telegramGroup: "https://t.me/+XnNypcNHm3JlOWRi", // група учасників (те саме посилання, що й канал)
  telegramTopics: {},           // { "1": "https://t.me/c/…/…", …, "12": "…" } - тема кожного тижня
  courses: { pm: { title: "Продакт з нуля", path: "/pm/" }, sql: { title: "SQL з нуля", path: "/sql/", soon: true }, bi: { title: "BI-аналітик з нуля", path: "/bi/", soon: true } }
};
