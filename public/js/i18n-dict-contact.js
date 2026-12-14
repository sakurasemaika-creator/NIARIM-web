(function () {
  const dict = window.NIARIM_I18N_DICT;
  const contact = {
    ja: {
      "contact.email.support": "NIARIMのサポート",
      "contact.email.studio": "MIRANIMA Studioの総合窓口",
      "contact.grievance.title": "苦情担当者（Grievance Officer）",
      "contact.grievance.body.html":
        "作品広場の投稿・コメントなどに関する苦情は、アプリ内の通報機能、または苦情担当者 Mizuki Nakura（名倉瑞月）宛てに <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a> へメールでお知らせください。対象の作品名またはURLと、苦情の理由を書いてください。受付から24時間以内に受付確認を行い、7日以内に対応結果をお知らせします。",
      "contact.email.storageNote.html":
        "NIARIMのサポート宛て（support@miranima-studio.com）に届いたメールは、対応のためMIRANIMAのサーバーにも保存します（添付ファイルそのものは保存しません）。MIRANIMA Studioの総合窓口宛て（contact@miranima-studio.com）のメールは、メールボックスで対応します。サーバーに保存した内容は受け付けてから1年が過ぎると自動で削除し、メールはMIRANIMAのメールボックスに残ります。NIARIMのサポートへのメールの扱いは<a href=\"/privacy/#art9\">プライバシーポリシー第9条第4項</a>にも定めています。",
      "contact.form.attachmentRemove": "外す",
      "contact.form.attachmentRemoveNamed": "%sを外す",
      "contact.form.legend": "お問い合わせフォーム",
      "contact.error.attachmentCount": "添付は3件までです。",
      "contact.error.attachmentFormat":
        "「%s」は対応形式ではないか、中身がありません。",
      "contact.error.attachmentSize":
        "「%s」は1件あたりのサイズ上限を超えています。",
      "contact.error.attachmentTotal":
        "添付の合計は20MBまでです。ファイルを減らしてください。",
      "contact.error.attachmentRejected":
        "添付を読み込めませんでした。ファイルが開けることと形式を確認してください。",
    },
    en: {
      "contact.email.support": "NIARIM support",
      "contact.email.studio": "MIRANIMA Studio general inquiries",
      "contact.grievance.title": "Grievance Officer",
      "contact.grievance.body.html":
        "For complaints about works, comments, or other content in the Work Plaza, use the in-app report feature or email the Grievance Officer, Mizuki Nakura, at <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>. Please include the title or URL of the work and the reason for your complaint. We will acknowledge receipt within 24 hours and let you know the outcome within 7 days.",
      "contact.email.storageNote.html":
        "Emails sent to NIARIM support (support@miranima-studio.com) are also stored on MIRANIMA’s servers so we can handle them (attachments themselves are not stored). Emails to MIRANIMA Studio general inquiries (contact@miranima-studio.com) are handled in the mailbox. The information stored on the servers is deleted automatically once a year has passed since receipt; the emails themselves stay in MIRANIMA’s mailbox. How emails to NIARIM support are handled is also set out in <a href=\"/privacy/#art9\">Article 9, paragraph 4 of the Privacy Policy</a>.",
      "contact.form.attachmentRemove": "Remove",
      "contact.form.attachmentRemoveNamed": "Remove %s",
      "contact.form.legend": "Contact form",
      "contact.error.attachmentCount": "You can attach up to 3 files.",
      "contact.error.attachmentFormat":
        "%s is empty or uses an unsupported format.",
      "contact.error.attachmentSize":
        "%s exceeds the size limit for a single file.",
      "contact.error.attachmentTotal":
        "Attachments may total up to 20 MB. Remove a file and try again.",
      "contact.error.attachmentRejected":
        "An attachment could not be read. Check that each file opens and uses a supported format.",
    },
    "zh-Hans": {
      "contact.email.support": "NIARIM 支持",
      "contact.email.studio": "MIRANIMA Studio 综合咨询",
      "contact.grievance.title": "投诉处理负责人（Grievance Officer）",
      "contact.grievance.body.html":
        "如对作品广场中的作品、评论等内容有投诉，请使用应用内的举报功能，或发送邮件至投诉处理负责人 Mizuki Nakura（名倉瑞月）：<a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>。请写明作品名称或URL以及投诉理由。我们将在收到后24小时内确认受理，并在7天内告知处理结果。",
      "contact.email.storageNote.html":
        "发送到 NIARIM 支持（support@miranima-studio.com）的邮件，为便于处理，也会保存在 MIRANIMA 的服务器上（不保存附件本身）。发送到 MIRANIMA Studio 综合咨询（contact@miranima-studio.com）的邮件将在邮箱中处理。保存在服务器上的内容自受理起满1年后自动删除，邮件本身仍保留在 MIRANIMA 的邮箱中。发送给 NIARIM 支持的邮件如何处理，另见<a href=\"/privacy/#art9\">隐私政策第9条第4款</a>。",
      "contact.form.attachmentRemove": "移除",
      "contact.form.attachmentRemoveNamed": "移除 %s",
      "contact.form.legend": "联系表单",
      "contact.error.attachmentCount": "最多可添加 3 个附件。",
      "contact.error.attachmentFormat": "“%s”为空或格式不受支持。",
      "contact.error.attachmentSize": "“%s”超出单个文件的大小限制。",
      "contact.error.attachmentTotal":
        "附件总大小不能超过 20 MB。请减少附件后重试。",
      "contact.error.attachmentRejected":
        "无法读取附件。请确认每个文件都能打开且格式受支持。",
    },
    "zh-Hant": {
      "contact.email.support": "NIARIM 支援",
      "contact.email.studio": "MIRANIMA Studio 一般聯絡",
      "contact.grievance.title": "申訴處理負責人（Grievance Officer）",
      "contact.grievance.body.html":
        "如對作品廣場中的作品、留言等內容有申訴，請使用應用程式內的檢舉功能，或寄送電子郵件至申訴處理負責人 Mizuki Nakura（名倉瑞月）：<a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>。請寫明作品名稱或URL以及申訴理由。我們將在收到後24小時內確認受理，並在7天內告知處理結果。",
      "contact.email.storageNote.html":
        "寄至 NIARIM 支援（support@miranima-studio.com）的電子郵件，為便於處理，也會儲存在 MIRANIMA 的伺服器上（不儲存附件本身）。寄至 MIRANIMA Studio 一般聯絡（contact@miranima-studio.com）的郵件將在信箱中處理。儲存在伺服器上的內容自受理起滿1年後自動刪除，郵件本身仍保留在 MIRANIMA 的信箱中。寄給 NIARIM 支援的郵件如何處理，另見<a href=\"/privacy/#art9\">隱私權政策第9條第4項</a>。",
      "contact.form.attachmentRemove": "移除",
      "contact.form.attachmentRemoveNamed": "移除 %s",
      "contact.form.legend": "聯絡表單",
      "contact.error.attachmentCount": "最多可加入 3 個附件。",
      "contact.error.attachmentFormat": "「%s」是空檔案或格式不受支援。",
      "contact.error.attachmentSize": "「%s」超過單一檔案的大小上限。",
      "contact.error.attachmentTotal":
        "附件總大小不得超過 20 MB。請移除檔案後再試一次。",
      "contact.error.attachmentRejected":
        "無法讀取附件。請確認每個檔案可開啟且格式受支援。",
    },
    ko: {
      "contact.email.support": "NIARIM 지원",
      "contact.email.studio": "MIRANIMA Studio 일반 문의",
      "contact.grievance.title": "고충 처리 담당자(Grievance Officer)",
      "contact.grievance.body.html":
        "작품 광장의 작품·댓글 등 콘텐츠에 대한 고충은 앱 내 신고 기능을 이용하거나, 고충 처리 담당자 Mizuki Nakura(名倉瑞月)에게 <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>으로 이메일을 보내 주세요. 대상 작품명 또는 URL과 고충 사유를 적어 주세요. 접수 후 24시간 이내에 접수 확인을 하고, 7일 이내에 처리 결과를 알려 드립니다.",
      "contact.email.storageNote.html":
        "NIARIM 지원(support@miranima-studio.com)으로 보낸 이메일은 문의에 대응하기 위해 MIRANIMA의 서버에도 저장됩니다(첨부 파일 자체는 저장되지 않습니다). MIRANIMA Studio 일반 문의(contact@miranima-studio.com)로 보낸 이메일은 메일함에서 대응합니다. 서버에 저장된 내용은 접수 후 1년이 지나면 자동으로 삭제되며, 이메일 자체는 MIRANIMA의 메일함에 남습니다. NIARIM 지원으로 보낸 이메일의 처리는 <a href=\"/privacy/#art9\">개인정보처리방침 제9조 제4항</a>에서도 정하고 있습니다.",
      "contact.form.attachmentRemove": "제거",
      "contact.form.attachmentRemoveNamed": "%s 제거",
      "contact.form.legend": "문의 양식",
      "contact.error.attachmentCount":
        "첨부 파일은 최대 3개까지 추가할 수 있습니다.",
      "contact.error.attachmentFormat":
        "‘%s’ 파일이 비어 있거나 지원되지 않는 형식입니다.",
      "contact.error.attachmentSize":
        "‘%s’ 파일이 개별 크기 제한을 초과했습니다.",
      "contact.error.attachmentTotal":
        "첨부 파일은 총 20MB까지 가능합니다. 파일을 줄이고 다시 시도해 주세요.",
      "contact.error.attachmentRejected":
        "첨부 파일을 읽을 수 없습니다. 파일이 열리는지, 지원되는 형식인지 확인해 주세요.",
    },
    fr: {
      "contact.email.support": "Assistance NIARIM",
      "contact.email.studio": "Demandes générales à MIRANIMA Studio",
      "contact.grievance.title": "Responsable des réclamations (Grievance Officer)",
      "contact.grievance.body.html":
        "Pour toute réclamation concernant une œuvre, un commentaire ou un autre contenu de la Galerie des œuvres, utilisez la fonction de signalement dans l’application ou écrivez à la responsable des réclamations, Mizuki Nakura, à <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>. Indiquez le titre ou l’URL de l’œuvre et le motif de votre réclamation. Nous accuserons réception sous 24 heures et vous communiquerons le résultat sous 7 jours.",
      "contact.email.storageNote.html":
        "Les e-mails envoyés à l’assistance NIARIM (support@miranima-studio.com) sont aussi enregistrés sur les serveurs de MIRANIMA afin que nous puissions les traiter (les pièces jointes elles-mêmes ne sont pas enregistrées). Les e-mails adressés aux demandes générales de MIRANIMA Studio (contact@miranima-studio.com) sont traités dans la boîte de réception. Les informations enregistrées sur les serveurs sont supprimées automatiquement lorsqu’un an s’est écoulé depuis la réception ; les e-mails eux-mêmes restent dans la boîte de réception de MIRANIMA. Le traitement des e-mails adressés à l’assistance NIARIM est également prévu à l’<a href=\"/privacy/#art9\">article 9, paragraphe 4, de la Politique de confidentialité</a>.",
      "contact.form.attachmentRemove": "Retirer",
      "contact.form.attachmentRemoveNamed": "Retirer %s",
      "contact.form.legend": "Formulaire de contact",
      "contact.error.attachmentCount":
        "Vous pouvez joindre jusqu’à 3 fichiers.",
      "contact.error.attachmentFormat":
        "Le fichier « %s » est vide ou son format n’est pas pris en charge.",
      "contact.error.attachmentSize":
        "Le fichier « %s » dépasse la taille maximale par fichier.",
      "contact.error.attachmentTotal":
        "Les pièces jointes sont limitées à 20 Mo au total. Retirez un fichier et réessayez.",
      "contact.error.attachmentRejected":
        "Impossible de lire une pièce jointe. Vérifiez que chaque fichier s’ouvre et que son format est pris en charge.",
    },
    es: {
      "contact.email.support": "Soporte de NIARIM",
      "contact.email.studio": "Consultas generales a MIRANIMA Studio",
      "contact.grievance.title": "Responsable de reclamaciones (Grievance Officer)",
      "contact.grievance.body.html":
        "Para reclamaciones sobre obras, comentarios u otros contenidos de la Plaza de obras, usa la función de denuncia de la aplicación o escribe a la responsable de reclamaciones, Mizuki Nakura, a <a href=\"mailto:support@miranima-studio.com\">support@miranima-studio.com</a>. Indica el título o la URL de la obra y el motivo de tu reclamación. Confirmaremos la recepción en un plazo de 24 horas y te comunicaremos el resultado en un plazo de 7 días.",
      "contact.email.storageNote.html":
        "Los correos enviados al soporte de NIARIM (support@miranima-studio.com) también se guardan en los servidores de MIRANIMA para poder atenderlos (los archivos adjuntos en sí no se guardan). Los correos dirigidos a las consultas generales de MIRANIMA Studio (contact@miranima-studio.com) se atienden en el buzón. La información guardada en los servidores se elimina automáticamente una vez transcurrido un año desde su recepción, y los correos en sí permanecen en el buzón de MIRANIMA. El tratamiento de los correos dirigidos al soporte de NIARIM también se recoge en el <a href=\"/privacy/#art9\">artículo 9, apartado 4, de la Política de privacidad</a>.",
      "contact.form.attachmentRemove": "Quitar",
      "contact.form.attachmentRemoveNamed": "Quitar %s",
      "contact.form.legend": "Formulario de contacto",
      "contact.error.attachmentCount": "Puedes adjuntar hasta 3 archivos.",
      "contact.error.attachmentFormat":
        "El archivo «%s» está vacío o tiene un formato incompatible.",
      "contact.error.attachmentSize":
        "El archivo «%s» supera el tamaño máximo por archivo.",
      "contact.error.attachmentTotal":
        "Los archivos adjuntos pueden sumar hasta 20 MB. Quita un archivo y vuelve a intentarlo.",
      "contact.error.attachmentRejected":
        "No se pudo leer un archivo adjunto. Comprueba que todos se puedan abrir y tengan un formato compatible.",
    },
  };
  for (const [lang, table] of Object.entries(contact))
    Object.assign(dict[lang], table);
})();
