(() => {
  const translations = {
    ja: {
      "accountDeletion.title": "NIARIMアカウントを削除",
      "accountDeletion.warning":
        "削除したアカウントと関連データは復元できません。",
      "accountDeletion.removed": "削除されるデータ",
      "accountDeletion.profile":
        "プロフィール、作品広場の投稿・フォロー・ブックマーク・おすすめ・ブロック・通報",
      "accountDeletion.rewards":
        "オパールの残高・履歴・交換した特典、ミッションや通知の履歴、端末トークン、ログインセッション",
      "accountDeletion.retained":
        "削除後も、次のものだけを保持します：古いログインを受け付けないためのGoogleアカウントの識別子のハッシュ値（2時間）、手続きの完了を確認するための個人を識別しない記号（24時間）、広告報酬の二重付与を防ぐための、個人を識別する情報を取り除いた受付記録（既存の有効期限まで）、削除した作品が再び表示されないようにするための作品IDのみの記録。障害時に一時的に保存したデータは7日以内、サーバーの記録（ログ）は1か月以内に自動で削除されます。",
      "accountDeletion.elsewhere":
        "端末に保存した作品とYouTube上の動画は手元に残ります。",
      "accountDeletion.subscriptions":
        "Google Playの定期購入は別途管理してください",
      "accountDeletion.signIn":
        "削除するNIARIMアカウントと同じGoogleアカウントで本人確認してください。",
      "accountDeletion.understood": "削除後に復元できないことを確認しました",
      "accountDeletion.delete": "アカウントを完全に削除する",
      "accountDeletion.retry": "やり直す",
      "accountDeletion.noscript": "本人確認と削除を続けるには、ブラウザでJavaScriptを有効にしてください。",
      "accountDeletion.loading": "本人確認を読み込んでいます。",
      "accountDeletion.verified":
        "本人確認が完了しました。表示されたアカウントを確認してください。",
      "accountDeletion.pending":
        "削除を処理しています。このページを閉じても処理は続きます。",
      "accountDeletion.complete": "NIARIMアカウントの削除が完了しました。",
      "accountDeletion.noAccount":
        "このGoogleアカウントに紐づくNIARIMアカウントは見つかりませんでした。",
      "accountDeletion.error":
        "手続きを続けられませんでした。時間をおいてやり直してください。",
      "accountDeletion.help.html": "アプリの設定からもアカウントを削除できます。本人確認ができない場合や手続きでお困りの場合は、<a href=\"/contact/\">お問い合わせフォーム</a>または <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a> へご連絡ください。",
    },
    en: {
      "accountDeletion.title": "Delete your NIARIM account",
      "accountDeletion.warning":
        "You can’t recover your account or its associated data after deletion.",
      "accountDeletion.removed": "Data that will be deleted",
      "accountDeletion.profile":
        "Your profile and your Work Plaza posts, follows, bookmarks, recommendations, blocks, and reports",
      "accountDeletion.rewards":
        "Your Opal balance and history, redeemed benefits, mission and notification history, device token, and login sessions",
      "accountDeletion.retained":
        "After deletion, we keep only the following: a hash of your Google account identifier to reject stale sign-ins (2 hours), a non-identifying symbol to confirm that the procedure completed (24 hours), ad-reward receipt records with identifying information removed, to prevent duplicate rewards (until their existing expiry), and work-ID-only records so deleted works are not shown again. Data temporarily stored during an outage is deleted automatically within 7 days, and server logs within one month.",
      "accountDeletion.elsewhere":
        "Projects saved on your device and videos on YouTube stay with you.",
      "accountDeletion.subscriptions":
        "Manage your Google Play subscription separately",
      "accountDeletion.signIn":
        "Verify your identity with the Google account you use for the NIARIM account you want to delete.",
      "accountDeletion.understood":
        "I understand that deletion can’t be undone",
      "accountDeletion.delete": "Permanently delete my account",
      "accountDeletion.retry": "Start again",
      "accountDeletion.noscript": "To verify your identity and continue with the deletion, turn on JavaScript in your browser.",
      "accountDeletion.loading": "Loading identity verification…",
      "accountDeletion.verified":
        "Your identity has been verified. Check the account shown above.",
      "accountDeletion.pending":
        "Deletion is in progress. It will continue if you close this page.",
      "accountDeletion.complete": "Your NIARIM account has been deleted.",
      "accountDeletion.noAccount":
        "We couldn’t find a NIARIM account linked to this Google account.",
      "accountDeletion.error":
        "We couldn’t continue. Wait a moment and try again.",
      "accountDeletion.help.html": "You can also delete your account from the app settings. If you cannot verify your identity or have trouble with the procedure, contact us via the <a href=\"/contact/\">contact form</a> or at <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>.",
    },
    "zh-Hans": {
      "accountDeletion.title": "删除 NIARIM 账号",
      "accountDeletion.warning": "账号及相关数据删除后无法恢复。",
      "accountDeletion.removed": "将删除的数据",
      "accountDeletion.profile": "个人资料，以及作品广场的投稿、关注、收藏、推荐、屏蔽和举报",
      "accountDeletion.rewards": "欧泊余额及记录、已兑换的权益、任务及通知记录、设备令牌和登录会话",
      "accountDeletion.retained":
        "删除后，我们仅保留以下内容：用于拒绝旧登录的 Google 账号标识符哈希值（2 小时）、用于确认手续完成的非识别性符号（24 小时）、为防止广告奖励重复发放而保留的已去除识别信息的接收记录（保留至其原有期限）、以及为防止已删除作品再次显示而保留的仅含作品 ID 的记录。故障时临时保存的数据将在 7 天内自动删除，服务器日志将在 1 个月内自动删除。",
      "accountDeletion.elsewhere":
        "设备上保存的作品和 YouTube 上的视频会保留。",
      "accountDeletion.subscriptions": "请另行管理 Google Play 订阅",
      "accountDeletion.signIn":
        "请使用与要删除的 NIARIM 账号关联的 Google 账号验证身份。",
      "accountDeletion.understood": "我了解删除后无法恢复",
      "accountDeletion.delete": "永久删除我的账号",
      "accountDeletion.retry": "重新开始",
      "accountDeletion.noscript": "如需继续进行身份验证和删除，请在浏览器中启用 JavaScript。",
      "accountDeletion.loading": "正在加载身份验证…",
      "accountDeletion.verified": "身份验证成功。请核对上方显示的账号。",
      "accountDeletion.pending": "正在删除账号。关闭此页面后，删除仍会继续。",
      "accountDeletion.complete": "你的 NIARIM 账号已删除。",
      "accountDeletion.noAccount": "未找到与此 Google 账号关联的 NIARIM 账号。",
      "accountDeletion.error": "无法继续操作。请稍后重试。",
      "accountDeletion.help.html": "也可以从应用的设置中删除账号。如果无法验证身份或手续遇到困难，请通过<a href=\"/contact/\">联系表单</a>或 <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a> 与我们联系。",
    },
    "zh-Hant": {
      "accountDeletion.title": "刪除 NIARIM 帳號",
      "accountDeletion.warning": "帳號及相關資料刪除後無法復原。",
      "accountDeletion.removed": "將刪除的資料",
      "accountDeletion.profile": "個人檔案，以及作品廣場的投稿、追蹤、收藏、推薦、封鎖和檢舉",
      "accountDeletion.rewards": "歐泊餘額及記錄、已兌換的權益、任務及通知記錄、裝置權杖和登入工作階段",
      "accountDeletion.retained":
        "刪除後，我們僅保留下列內容：用於拒絕舊登入的 Google 帳號識別碼雜湊值（2 小時）、用於確認手續完成的非識別性符號（24 小時）、為防止廣告獎勵重複發放而保留的已去除識別資訊的接收記錄（保留至其原有期限），以及為防止已刪除作品再次顯示而保留的僅含作品 ID 的記錄。故障時暫時儲存的資料將於 7 天內自動刪除，伺服器記錄（日誌）將於 1 個月內自動刪除。",
      "accountDeletion.elsewhere":
        "儲存在裝置上的作品和 YouTube 上的影片會保留。",
      "accountDeletion.subscriptions": "請另行管理 Google Play 訂閱",
      "accountDeletion.signIn":
        "請使用與要刪除的 NIARIM 帳號連結的 Google 帳號驗證身分。",
      "accountDeletion.understood": "我了解刪除後無法復原",
      "accountDeletion.delete": "永久刪除我的帳號",
      "accountDeletion.retry": "重新開始",
      "accountDeletion.noscript": "如需繼續進行身分驗證和刪除，請在瀏覽器中啟用 JavaScript。",
      "accountDeletion.loading": "正在載入身分驗證…",
      "accountDeletion.verified": "身分驗證成功。請核對上方顯示的帳號。",
      "accountDeletion.pending": "正在刪除帳號。關閉此頁面後，刪除仍會繼續。",
      "accountDeletion.complete": "你的 NIARIM 帳號已刪除。",
      "accountDeletion.noAccount":
        "找不到與這個 Google 帳號連結的 NIARIM 帳號。",
      "accountDeletion.error": "無法繼續操作。請稍後再試。",
      "accountDeletion.help.html": "也可以從應用程式的設定中刪除帳號。如果無法驗證身分或手續遇到困難，請透過<a href=\"/contact/\">聯絡表單</a>或 <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a> 與我們聯絡。",
    },
    ko: {
      "accountDeletion.title": "NIARIM 계정 삭제",
      "accountDeletion.warning":
        "삭제한 계정과 관련 데이터는 복구할 수 없습니다.",
      "accountDeletion.removed": "삭제되는 데이터",
      "accountDeletion.profile": "프로필과 작품 광장의 게시물, 팔로우, 북마크, 추천, 차단 및 신고",
      "accountDeletion.rewards": "오팔 잔액과 내역, 교환한 혜택, 미션 및 알림 기록, 기기 토큰, 로그인 세션",
      "accountDeletion.retained":
        "삭제 후에도 다음 항목만 보관합니다: 오래된 로그인을 받지 않기 위한 Google 계정 식별자의 해시값(2시간), 절차 완료를 확인하기 위한 개인을 식별하지 않는 기호(24시간), 광고 보상 중복 지급을 막기 위한, 개인을 식별하는 정보를 제거한 접수 기록(기존 유효 기간까지), 삭제한 작품이 다시 표시되지 않도록 하기 위한 작품 ID만으로 된 기록. 장애 시 일시적으로 저장한 데이터는 7일 이내에, 서버 기록(로그)은 1개월 이내에 자동으로 삭제됩니다.",
      "accountDeletion.elsewhere":
        "기기에 저장한 작품과 YouTube 동영상은 그대로 남습니다.",
      "accountDeletion.subscriptions":
        "Google Play 구독은 별도로 관리해 주세요",
      "accountDeletion.signIn":
        "삭제하려는 NIARIM 계정에 연결된 Google 계정으로 본인 확인을 해 주세요.",
      "accountDeletion.understood": "삭제 후 복구할 수 없음을 확인했습니다",
      "accountDeletion.delete": "내 계정 영구 삭제",
      "accountDeletion.retry": "처음부터 다시 시작",
      "accountDeletion.noscript": "본인 확인과 삭제를 계속하려면 브라우저에서 JavaScript를 켜 주세요.",
      "accountDeletion.loading": "본인 확인을 불러오는 중입니다.",
      "accountDeletion.verified":
        "본인 확인이 완료되었습니다. 위에 표시된 계정을 확인해 주세요.",
      "accountDeletion.pending":
        "삭제를 처리하는 중입니다. 이 페이지를 닫아도 계속 진행됩니다.",
      "accountDeletion.complete": "NIARIM 계정이 삭제되었습니다.",
      "accountDeletion.noAccount":
        "이 Google 계정에 연결된 NIARIM 계정을 찾을 수 없습니다.",
      "accountDeletion.error":
        "진행할 수 없습니다. 잠시 후 다시 시도해 주세요.",
      "accountDeletion.help.html": "앱 설정에서도 계정을 삭제할 수 있습니다. 본인 확인이 되지 않거나 절차에 어려움이 있으면 <a href=\"/contact/\">문의 양식</a> 또는 <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>으로 연락해 주세요.",
    },
    fr: {
      "accountDeletion.title": "Supprimer votre compte NIARIM",
      "accountDeletion.warning":
        "Après la suppression, vous ne pourrez plus récupérer votre compte ni les données associées.",
      "accountDeletion.removed": "Données supprimées",
      "accountDeletion.profile":
        "Votre profil et vos publications, abonnements, favoris, recommandations, blocages et signalements dans la Place des œuvres",
      "accountDeletion.rewards":
        "Votre solde d’opales et son historique, les avantages obtenus en échange, l’historique des missions et des notifications, le jeton de l’appareil et les sessions de connexion",
      "accountDeletion.retained":
        "Après la suppression, nous ne conservons que les éléments suivants : une empreinte de hachage de l’identifiant de votre compte Google pour refuser les anciennes connexions (2 heures), un symbole non identifiant pour confirmer l’achèvement de la procédure (24 heures), des enregistrements de réception de récompenses publicitaires dont les informations identifiantes ont été retirées, afin d’éviter les récompenses en double (jusqu’à leur expiration existante), et des enregistrements ne contenant que l’identifiant de l’œuvre pour que les œuvres supprimées ne réapparaissent pas. Les données stockées temporairement lors d’une panne sont supprimées automatiquement sous 7 jours, et les journaux du serveur sous un mois.",
      "accountDeletion.elsewhere":
        "Vos projets enregistrés sur votre appareil et vos vidéos sur YouTube restent accessibles.",
      "accountDeletion.subscriptions":
        "Gérez votre abonnement Google Play séparément",
      "accountDeletion.signIn":
        "Vérifiez votre identité avec le compte Google associé au compte NIARIM à supprimer.",
      "accountDeletion.understood":
        "Je comprends que la suppression est irréversible",
      "accountDeletion.delete": "Supprimer définitivement mon compte",
      "accountDeletion.retry": "Recommencer",
      "accountDeletion.noscript": "Pour vérifier votre identité et poursuivre la suppression, activez JavaScript dans votre navigateur.",
      "accountDeletion.loading": "Chargement de la vérification d’identité…",
      "accountDeletion.verified":
        "Votre identité est vérifiée. Vérifiez le compte affiché ci-dessus.",
      "accountDeletion.pending":
        "La suppression est en cours. Elle se poursuit si vous fermez cette page.",
      "accountDeletion.complete": "Votre compte NIARIM a été supprimé.",
      "accountDeletion.noAccount":
        "Aucun compte NIARIM associé à ce compte Google n’a été trouvé.",
      "accountDeletion.error":
        "Impossible de continuer. Réessayez dans un instant.",
      "accountDeletion.help.html": "Vous pouvez aussi supprimer votre compte depuis les réglages de l’application. Si vous ne pouvez pas vérifier votre identité ou si la procédure vous pose problème, contactez-nous via le <a href=\"/contact/\">formulaire de contact</a> ou à <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>.",
    },
    es: {
      "accountDeletion.title": "Eliminar tu cuenta de NIARIM",
      "accountDeletion.warning":
        "Una vez eliminada tu cuenta, ni la cuenta ni sus datos asociados podrán recuperarse.",
      "accountDeletion.removed": "Datos que se eliminarán",
      "accountDeletion.profile":
        "Tu perfil y tus publicaciones, cuentas que sigues, marcadores, recomendaciones, bloqueos y denuncias en la Plaza de Obras",
      "accountDeletion.rewards":
        "Tu saldo de ópalos y su historial, las ventajas canjeadas, el historial de misiones y notificaciones, el token del dispositivo y las sesiones de inicio de sesión",
      "accountDeletion.retained":
        "Tras la eliminación, solo conservamos lo siguiente: un hash del identificador de tu cuenta de Google para rechazar inicios de sesión antiguos (2 horas), un símbolo que no te identifica para confirmar que el procedimiento se completó (24 horas), registros de recepción de recompensas publicitarias sin información identificativa, para evitar recompensas duplicadas (hasta su vencimiento existente), y registros que contienen solo el ID de la obra para que las obras eliminadas no vuelvan a mostrarse. Los datos guardados temporalmente durante una avería se eliminan automáticamente en un plazo de 7 días, y los registros del servidor en el plazo de un mes.",
      "accountDeletion.elsewhere":
        "Los proyectos guardados en tu dispositivo y tus vídeos de YouTube seguirán disponibles.",
      "accountDeletion.subscriptions":
        "Gestiona por separado tu suscripción en Google Play",
      "accountDeletion.signIn":
        "Verifica tu identidad con la cuenta de Google vinculada a la cuenta de NIARIM que quieres eliminar.",
      "accountDeletion.understood":
        "Entiendo que la eliminación es irreversible",
      "accountDeletion.delete": "Eliminar mi cuenta permanentemente",
      "accountDeletion.retry": "Volver a empezar",
      "accountDeletion.noscript": "Para verificar tu identidad y continuar con la eliminación, activa JavaScript en tu navegador.",
      "accountDeletion.loading": "Cargando la verificación de identidad…",
      "accountDeletion.verified":
        "Tu identidad se ha verificado. Comprueba la cuenta que aparece arriba.",
      "accountDeletion.pending":
        "La eliminación está en curso. Continuará aunque cierres esta página.",
      "accountDeletion.complete": "Tu cuenta de NIARIM se ha eliminado.",
      "accountDeletion.noAccount":
        "No encontramos ninguna cuenta de NIARIM vinculada a esta cuenta de Google.",
      "accountDeletion.error":
        "No se pudo continuar. Espera un momento e inténtalo de nuevo.",
      "accountDeletion.help.html": "También puedes eliminar tu cuenta desde los ajustes de la app. Si no puedes verificar tu identidad o tienes problemas con el procedimiento, contáctanos mediante el <a href=\"/contact/\">formulario de contacto</a> o en <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>.",
    },
  };
  const dict = window.NIARIM_I18N_DICT;
  for (const [lang, messages] of Object.entries(translations)) {
    Object.assign(dict[lang], messages);
  }
})();
