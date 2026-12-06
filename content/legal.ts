// Customer-facing legal texts for /terms, /privacy and /cookies, in three languages.
// Business facts come from siteSettings.legal; a value left empty there is left out of the text.
// These texts describe how the site works today: orders are requests agreed on WhatsApp,
// there is no online payment, no account, no analytics and no newsletter.
// Have them checked by an Italian lawyer or accountant before launch.

import { siteSettings } from "@/content/site";
import type { Locale } from "@/lib/localization/config";

export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] };

const { companyName, vatNumber, registeredAddress, paymentMethods, cancellationTerms } = siteSettings.legal;
const email = siteSettings.email;
const phone = siteSettings.telephone;

/** "Company, VAT no. 123, Address", leaving out whatever is not filled in; the brand name if nothing is. */
function identity(vatLabel: string) {
  const parts = [companyName, vatNumber && `${vatLabel} ${vatNumber}`, registeredAddress].filter(Boolean);
  return parts.length ? parts.join(", ") : siteSettings.brandName;
}
const contact = (whatsapp: string) => [`${whatsapp} ${phone}`, email].filter(Boolean).join(", ");
/** Ends a sentence with ": value." when the value exists, or just "." when it does not. */
const tail = (value: string) => (value ? `: ${value}.` : ".");
const updated = { ru: "Обновлено: 6 декабря 2026", en: "Last updated: 6 December 2026", it: "Aggiornato il 6 dicembre 2026" };

const terms: Record<Locale, LegalDoc> = {
  ru: {
    title: "Условия заказа",
    updated: updated.ru,
    intro: `Сайт принадлежит ${identity("P.IVA")} (далее — «студия»). Связь: ${contact("WhatsApp")}.`,
    sections: [
      { heading: "Как оформляется заказ", paragraphs: [
        "Корзина и форма на сайте не оформляют покупку и не списывают деньги. После отправки открывается WhatsApp с текстом вашей заявки.",
        "Мы проверяем наличие цветов, подтверждаем состав, итоговую стоимость, стоимость доставки, дату и время. Заказ считается принятым, только когда студия подтвердила его в переписке и вы согласились с условиями."
      ] },
      { heading: "Цены и состав", paragraphs: [
        "Цены в каталоге ориентировочные и указаны в евро. Окончательная цена зависит от сезона и наличия цветов и подтверждается до оплаты.",
        "Каждая композиция собирается вручную. Состав и оттенки могут отличаться от фото; мы сохраняем стиль, настроение и ценность композиции."
      ] },
      { heading: "Оплата", paragraphs: [
        `Способ и срок оплаты мы согласуем в WhatsApp после подтверждения заказа${tail(paymentMethods.ru)}`
      ] },
      { heading: "Доставка", paragraphs: [
        "Доставляем по Комо, в города на озере, на виллы и в отели, а также по договорённости в другие места. Стоимость зависит от адреса и подтверждается вместе с заказом.",
        "Если получателя нет на месте, мы связываемся с вами, чтобы договориться о повторной доставке или о том, кому оставить цветы."
      ] },
      { heading: "Отмена и возврат", paragraphs: [
        "Цветы — товар, который быстро портится и изготавливается по вашему заказу, поэтому право на отказ от покупки в течение 14 дней к ним не применяется (ст. 59 Кодекса потребителей Италии).",
        "Если вы хотите отменить или изменить заказ, напишите нам как можно раньше." + (cancellationTerms.ru ? ` Условия отмены после закупки цветов: ${cancellationTerms.ru}.` : ""),
        "Если композиция пришла повреждённой, пришлите фото в день доставки, и мы предложим решение."
      ] },
      { heading: "Персональные данные", paragraphs: ["Как мы обращаемся с вашими данными, описано в политике конфиденциальности."] },
      { heading: "Применимое право", paragraphs: ["К этим условиям применяется право Италии. Ваши права потребителя по законодательству страны проживания сохраняются."] }
    ]
  },
  en: {
    title: "Order terms",
    updated: updated.en,
    intro: `This site belongs to ${identity("VAT no.")} (“the studio”). Contact: ${contact("WhatsApp")}.`,
    sections: [
      { heading: "How ordering works", paragraphs: [
        "The bag and the forms on this site do not complete a purchase or take any money. Sending them opens WhatsApp with your request.",
        "We check flower availability and confirm the composition, final price, delivery fee, date and time. An order is accepted only once the studio has confirmed it in the chat and you have agreed."
      ] },
      { heading: "Prices and composition", paragraphs: [
        "Catalogue prices are indicative and in euros. The final price depends on the season and flower availability and is confirmed before payment.",
        "Every arrangement is made by hand. Flowers and shades may differ from the photos; we keep the style, mood and value of the arrangement."
      ] },
      { heading: "Payment", paragraphs: [`We agree the payment method and timing on WhatsApp once the order is confirmed${tail(paymentMethods.en)}`] },
      { heading: "Delivery", paragraphs: [
        "We deliver across Como, to lakeside towns, villas and hotels, and elsewhere by arrangement. The fee depends on the address and is confirmed with your order.",
        "If the recipient is not there, we contact you to arrange a second delivery or where to leave the flowers."
      ] },
      { heading: "Cancellations and refunds", paragraphs: [
        "Flowers perish quickly and are made to order, so the 14-day right of withdrawal does not apply to them (Article 59, Italian Consumer Code).",
        "If you need to cancel or change an order, tell us as early as you can." + (cancellationTerms.en ? ` Terms once the flowers have been bought: ${cancellationTerms.en}.` : ""),
        "If an arrangement arrives damaged, send us a photo on the day of delivery and we will offer a solution."
      ] },
      { heading: "Personal data", paragraphs: ["How we handle your data is explained in the privacy notice."] },
      { heading: "Governing law", paragraphs: ["These terms are governed by Italian law. You keep any consumer rights the law of your home country gives you."] }
    ]
  },
  it: {
    title: "Condizioni d'ordine",
    updated: updated.it,
    intro: `Il sito appartiene a ${identity("P.IVA")} («lo studio»). Contatti: ${contact("WhatsApp")}.`,
    sections: [
      { heading: "Come funziona l'ordine", paragraphs: [
        "Il carrello e i moduli del sito non concludono un acquisto e non addebitano nulla. Inviandoli si apre WhatsApp con la tua richiesta.",
        "Verifichiamo la disponibilità dei fiori e confermiamo composizione, prezzo finale, costo di consegna, data e orario. L'ordine è accettato solo quando lo studio lo conferma in chat e tu sei d'accordo."
      ] },
      { heading: "Prezzi e composizione", paragraphs: [
        "I prezzi del catalogo sono indicativi e in euro. Il prezzo finale dipende dalla stagione e dalla disponibilità dei fiori e viene confermato prima del pagamento.",
        "Ogni composizione è fatta a mano. Fiori e tonalità possono differire dalle foto; manteniamo stile, atmosfera e valore della composizione."
      ] },
      { heading: "Pagamento", paragraphs: [`Modalità e tempi di pagamento li concordiamo su WhatsApp dopo la conferma dell'ordine${tail(paymentMethods.it)}`] },
      { heading: "Consegna", paragraphs: [
        "Consegniamo a Como, nei paesi del lago, in ville e hotel e, su accordo, altrove. Il costo dipende dall'indirizzo e viene confermato con l'ordine.",
        "Se il destinatario non è presente, ti contattiamo per concordare una nuova consegna o dove lasciare i fiori."
      ] },
      { heading: "Annullamenti e rimborsi", paragraphs: [
        "I fiori sono beni deperibili e realizzati su ordinazione: il diritto di recesso di 14 giorni non si applica (art. 59 del Codice del Consumo).",
        "Se devi annullare o modificare un ordine, avvisaci il prima possibile." + (cancellationTerms.it ? ` Condizioni dopo l'acquisto dei fiori: ${cancellationTerms.it}.` : ""),
        "Se una composizione arriva danneggiata, inviaci una foto il giorno della consegna e ti proporremo una soluzione."
      ] },
      { heading: "Dati personali", paragraphs: ["Come trattiamo i tuoi dati è spiegato nell'informativa privacy."] },
      { heading: "Legge applicabile", paragraphs: ["Queste condizioni sono regolate dalla legge italiana. Restano salvi i diritti che la legge del tuo paese di residenza riconosce ai consumatori."] }
    ]
  }
};

const privacy: Record<Locale, LegalDoc> = {
  ru: {
    title: "Политика конфиденциальности",
    updated: updated.ru,
    intro: `Ответственный за обработку данных: ${identity("P.IVA")}. Вопросы о данных: ${email || `WhatsApp ${phone}`}.`,
    sections: [
      { heading: "Какие данные мы получаем", paragraphs: [
        "Только то, что вы сами пишете в заявке: имя, телефон, email (если указали), адрес доставки, имя и телефон получателя, текст открытки и комментарии.",
        "Сайт не создаёт учётных записей, не принимает оплату и не использует аналитику или рекламные трекеры."
      ] },
      { heading: "Как данные к нам попадают", paragraphs: [
        "Формы на сайте ничего не сохраняют на наших серверах; подготовленная заявка хранится только в вашей вкладке браузера. Они открывают WhatsApp с готовым текстом, и вы сами отправляете его нам. Сообщение обрабатывает WhatsApp (Meta Platforms Ireland Ltd.) по своим правилам."
      ] },
      { heading: "Зачем мы их используем", paragraphs: [
        "Чтобы ответить на запрос, подтвердить и выполнить заказ, доставить цветы и выполнить налоговые обязанности. Основание — исполнение договора и шаги по вашему запросу (ст. 6.1.b GDPR), а также требования закона (ст. 6.1.c)."
      ] },
      { heading: "Кому передаются", paragraphs: ["Курьеру — только то, что нужно для доставки. Бухгалтеру — данные для учёта. Мы не продаём данные и не используем их для рекламы."] },
      { heading: "Как долго храним", paragraphs: ["Переписку о заказе — пока это нужно для заказа и возможных вопросов по нему; учётные документы — столько, сколько требует итальянский закон (обычно 10 лет)."] },
      { heading: "Ваши права", paragraphs: [
        `Вы можете запросить доступ к данным, их исправление или удаление, ограничение обработки, перенос данных и возразить против обработки: напишите на ${email}. Вы также вправе подать жалобу в Garante per la protezione dei dati personali (garanteprivacy.it).`
      ] }
    ]
  },
  en: {
    title: "Privacy notice",
    updated: updated.en,
    intro: `Data controller: ${identity("VAT no.")}. Questions about your data: ${email || `WhatsApp ${phone}`}.`,
    sections: [
      { heading: "What we receive", paragraphs: [
        "Only what you write in your request: name, phone, email (if given), delivery address, the recipient's name and phone, the card message and notes.",
        "The site has no accounts, takes no payments and uses no analytics or advertising trackers."
      ] },
      { heading: "How it reaches us", paragraphs: [
        "The forms on this site store nothing on our servers; a prepared request is kept only in your own browser tab. They open WhatsApp with the text ready, and you send it to us yourself. WhatsApp (Meta Platforms Ireland Ltd.) processes the message under its own terms."
      ] },
      { heading: "Why we use it", paragraphs: [
        "To answer your enquiry, confirm and fulfil your order, deliver the flowers and meet tax obligations. Legal basis: performing a contract and steps you asked for (GDPR Art. 6(1)(b)) and legal obligations (Art. 6(1)(c))."
      ] },
      { heading: "Who sees it", paragraphs: ["Our courier, only what is needed for delivery; our accountant, for bookkeeping. We do not sell your data or use it for advertising."] },
      { heading: "How long we keep it", paragraphs: ["Order messages for as long as the order and any questions about it need; accounting records for as long as Italian law requires (usually 10 years)."] },
      { heading: "Your rights", paragraphs: [
        `You can ask to access, correct or delete your data, restrict or object to its use, or receive a copy: write to ${email}. You can also complain to the Garante per la protezione dei dati personali (garanteprivacy.it).`
      ] }
    ]
  },
  it: {
    title: "Informativa privacy",
    updated: updated.it,
    intro: `Titolare del trattamento: ${identity("P.IVA")}. Per domande sui dati: ${email || `WhatsApp ${phone}`}.`,
    sections: [
      { heading: "Quali dati riceviamo", paragraphs: [
        "Solo ciò che scrivi nella richiesta: nome, telefono, email (se indicata), indirizzo di consegna, nome e telefono del destinatario, messaggio del biglietto e note.",
        "Il sito non prevede account, non accetta pagamenti e non usa strumenti di analisi o tracciamento pubblicitario."
      ] },
      { heading: "Come ci arrivano", paragraphs: [
        "I moduli del sito non salvano nulla sui nostri server; la richiesta preparata resta solo nella tua scheda del browser. Aprono WhatsApp con il testo pronto e sei tu a inviarcelo. Il messaggio è trattato da WhatsApp (Meta Platforms Ireland Ltd.) secondo le sue condizioni."
      ] },
      { heading: "Perché li usiamo", paragraphs: [
        "Per rispondere alla richiesta, confermare ed eseguire l'ordine, consegnare i fiori e adempiere agli obblighi fiscali. Base giuridica: esecuzione del contratto e misure richieste da te (art. 6.1.b GDPR) e obblighi di legge (art. 6.1.c)."
      ] },
      { heading: "A chi li comunichiamo", paragraphs: ["Al corriere, solo quanto serve per la consegna; al commercialista, per la contabilità. Non vendiamo i dati e non li usiamo per pubblicità."] },
      { heading: "Per quanto tempo", paragraphs: ["I messaggi sull'ordine per il tempo necessario all'ordine e a eventuali domande; i documenti contabili per il tempo previsto dalla legge italiana (di norma 10 anni)."] },
      { heading: "I tuoi diritti", paragraphs: [
        `Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità od opporti al trattamento scrivendo a ${email}. Puoi anche presentare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).`
      ] }
    ]
  }
};

const cookies: Record<Locale, LegalDoc> = {
  ru: {
    title: "Политика cookie",
    updated: updated.ru,
    intro: "Сайт использует только технически необходимое хранилище браузера. Аналитики, рекламы и сторонних трекеров нет.",
    sections: [
      { heading: "Что сохраняется в вашем браузере", paragraphs: [
        "Корзина — чтобы выбранные композиции не пропали при переходе между страницами.",
        "Подготовленная заявка — её текст с именами, телефонами и адресом хранится только в этой вкладке, чтобы вы могли снова открыть WhatsApp. Текст удаляется, когда вы отмечаете, что отправили заявку, или закрываете вкладку.",
        "Корзина и заявка остаются на вашем устройстве и не передаются нам, пока вы сами не отправите сообщение.",
        "Язык — cookie NEXT_LOCALE запоминает выбранный язык до закрытия браузера и передаётся сайту при открытии страниц. В нём нет ничего, кроме языка.",
        "Всё это можно удалить в настройках браузера."
      ] },
      { heading: "Внешние сервисы", paragraphs: ["Ссылки на WhatsApp и Instagram открывают эти сервисы; там действуют их собственные правила о cookie."] }
    ]
  },
  en: {
    title: "Cookie policy",
    updated: updated.en,
    intro: "This site only uses browser storage that it needs to work. There is no analytics, advertising or third-party tracking.",
    sections: [
      { heading: "What is stored in your browser", paragraphs: [
        "Your bag, so the arrangements you chose stay there as you move between pages.",
        "Your prepared request: its text, with names, phone numbers and the address, is kept in that tab only, so you can open WhatsApp again. The text is removed when you confirm you have sent it, or when you close the tab.",
        "The bag and the request stay on your device and do not reach us until you send the message yourself.",
        "Your language: a cookie called NEXT_LOCALE remembers the language you chose until you close the browser, and is sent to this site when you open a page. It holds nothing but the language.",
        "You can delete all of this in your browser settings."
      ] },
      { heading: "Outside services", paragraphs: ["Links to WhatsApp and Instagram open those services, which apply their own cookie rules."] }
    ]
  },
  it: {
    title: "Informativa cookie",
    updated: updated.it,
    intro: "Il sito usa solo la memoria del browser tecnicamente necessaria. Nessuno strumento di analisi, pubblicità o tracciamento di terze parti.",
    sections: [
      { heading: "Cosa resta nel tuo browser", paragraphs: [
        "Il carrello, perché le composizioni scelte non si perdano passando da una pagina all'altra.",
        "La richiesta preparata: il testo, con nomi, telefoni e indirizzo, resta solo in quella scheda, così puoi riaprire WhatsApp. Il testo viene eliminato quando confermi di averla inviata o quando chiudi la scheda.",
        "Carrello e richiesta restano sul tuo dispositivo e non ci arrivano finché non invii tu il messaggio.",
        "La lingua: un cookie chiamato NEXT_LOCALE ricorda la lingua scelta fino alla chiusura del browser e viene inviato al sito quando apri una pagina. Contiene solo la lingua.",
        "Puoi cancellare tutto dalle impostazioni del browser."
      ] },
      { heading: "Servizi esterni", paragraphs: ["I link a WhatsApp e Instagram aprono quei servizi, che applicano le proprie regole sui cookie."] }
    ]
  }
};

export const legalDocs = { terms, privacy, cookies };
