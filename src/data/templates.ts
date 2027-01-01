export type ArtworkVariant =
  | "baghdad"
  | "jasmine"
  | "arabesque"
  | "palm"
  | "mirror"
  | "noor"
  | "document"
  | "chest"
  | "layers";
export type TemplateCategoryId = "all" | "heritage" | "classic" | "modern" | "royal";

export interface TemplateCategory {
  id: TemplateCategoryId;
  nameAr: string;
}

export interface InvitationTemplate {
  id: string;
  nameAr: string;
  category: Exclude<TemplateCategoryId, "all">;
  categoryAr: string;
  artwork: ArtworkVariant;
  shortDescription: string;
  description: string;
  names: [string, string];
  dateAr: string;
  venueAr: string;
  number: string;
  /**
   * «الوثيقة», «صندوق الجهاز» and «دفتر الحكاية» are QIRA's finished
   * signature templates (first, second, third). The other six are
   * early previews
   * still in development, not finished templates — copy must say so
   * wherever they appear.
   */
  status: "signature" | "preview";
  /*
   * Every template is available with every package (Ali, 2026-12-31).
   * Package differences are link/guest features, never template access:
   * Starter = shared link (guest writes name + companions, then signs);
   * Premium/Royal = private link with the guest name pre-written.
   */
}

export const templateCategories: readonly TemplateCategory[] = [
  { id: "all", nameAr: "الكل" },
  { id: "heritage", nameAr: "تراثية" },
  { id: "classic", nameAr: "كلاسيكية" },
  { id: "modern", nameAr: "عصرية" },
  { id: "royal", nameAr: "ملكية" },
];

export const invitationTemplates: readonly InvitationTemplate[] = [
  {
    id: "the-document",
    nameAr: "الوثيقة",
    category: "classic",
    categoryAr: "كلاسيكية",
    artwork: "document",
    shortDescription: "دعوة تُحرَّر عقدًا بالحبر، وآخر بنودها توقيع ضيفك.",
    description:
      "قالب قِرى الأول: الدعوة وثيقة قران فاخرة على ورق قطني، تُكتب بنودها بالحبر بندًا بندًا، ويوقّع العروسان، وينضغط ختم قِرى، وآخر بند لضيفك يوقّعه بإصبعه شاهدًا على الحكاية. متاح مع كل الباقات: مع مميزة وملكية اسم كل ضيف مكتوب في وثيقته من رابطه الخاص، ومع الأساسية يكتب الضيف اسمه وعدد مرافقيه ثم يوقّع.",
    names: ["ليان", "عمر"],
    dateAr: "الأحد، ١٨ نيسان ٢٠٢٧",
    venueAr: "بغداد · قصر الأصالة",
    number: "01",
    status: "signature",
  },
  {
    id: "the-chest",
    nameAr: "صندوق الجهاز",
    category: "heritage",
    categoryAr: "تراثية",
    artwork: "chest",
    shortDescription: "صندوق جهاز يفتح ضيفك أدراجه بيده، وآخر درج مفتاحه.",
    description:
      "قالب قِرى الثاني: الدعوة صندوق جهاز عروس خشبي، يفتح الضيف أدراجه بيده درجًا درجًا — درج الرسائل للحكاية، ودرج الموعد، ودرج المكان — وآخر درج فيه مفتاحه وتأكيد حضوره ومرافقوه، فيُقفل الصندوق على فرحته. متاح مع كل الباقات: مع مميزة وملكية اسم كل ضيف مكتوب من رابطه الخاص، ومع الأساسية يكتب الضيف اسمه وعدد مرافقيه. ونص الدعوة جاهز من قِرى، ويستطيع الزبون تعديله من لوحته إن أحب.",
    names: ["ليان", "عمر"],
    dateAr: "الأحد، ١٨ نيسان ٢٠٢٧",
    venueAr: "بغداد · قصر الأصالة",
    number: "02",
    status: "signature",
  },
  {
    id: "the-story-book",
    nameAr: "دفتر الحكاية",
    category: "classic",
    categoryAr: "كلاسيكية",
    artwork: "layers",
    shortDescription: "دفتر قطني يقلّب ضيفك صفحاته بيده، وآخر صفحة حضوره.",
    description:
      "قالب قِرى الثالث: الدعوة دفتر حكاية ببطاقة قطنية سميكة، يقلّب الضيف صفحاته بيده بهدوء — صفحة الحكاية، وصفحة الموعد، وصفحة المكان — وآخر صفحة لحضوره ومرافقيه يختمها بنفسه. فخامة هادئة بلا صخب. متاح مع كل الباقات: مع مميزة وملكية اسم كل ضيف مكتوب من رابطه الخاص، ومع الأساسية يكتب الضيف اسمه وعدد مرافقيه. ونص الدعوة جاهز من قِرى، ويستطيع الزبون تعديله من لوحته إن أحب.",
    names: ["ليان", "عمر"],
    dateAr: "الأحد، ١٨ نيسان ٢٠٢٧",
    venueAr: "بغداد · قصر الأصالة",
    number: "03",
    status: "signature",
  },
  {
    id: "baghdad-night",
    nameAr: "ظل الشناشيل",
    category: "heritage",
    categoryAr: "تراثية",
    artwork: "baghdad",
    shortDescription: "فتح بالختم وضوء شناشيل متحرك على حبر عنابي هادئ.",
    description:
      "تصميم مستوحى من ضوء الشناشيل في بيوت بغداد القديمة: ختم اللوجو يفتح الدعوة، وخطوط ورد الشناشيل الرفيعة تترك أسماؤكما في القلب.",
    names: ["ليان", "عمر"],
    dateAr: "الأحد، ٢٠ كانون الأول ٢٠٢٦",
    venueAr: "بغداد · قصر الأصالة",
    number: "04",
    status: "preview",
  },
  {
    id: "jasmine-court",
    nameAr: "رخام الموصل",
    category: "classic",
    categoryAr: "كلاسيكية",
    artwork: "jasmine",
    shortDescription: "حرير ولؤلؤ وقصدير وورد، بهدوء يشبه الصباح.",
    description:
      "تفاصيل دعوة وورد الشناشيل على رخام فاتح، وفراغ واسع يبقي الأسماء واضحة. مناسب لمن يحب الهدوء والفخامة الصامتة.",
    names: ["زينب", "علي"],
    dateAr: "الجمعة، ١٢ آذار ٢٠٢٧",
    venueAr: "أربيل · حدائق الياسمين",
    number: "05",
    status: "preview",
  },
  {
    id: "arabesque-legacy",
    nameAr: "طابوق بغداد",
    category: "royal",
    categoryAr: "ملكية",
    artwork: "arabesque",
    shortDescription: "عمارة بغدادية وطين وردي، دون زخرفة زائدة.",
    description:
      "شبكة طابوق بغداد كإيقاع هادئ حول الأسماء، مع شناشيل وضوء عصر. حضور فخم بلا مبالغة، وقراءة واضحة على شاشات الهاتف.",
    names: ["مريم", "حسن"],
    dateAr: "السبت، ٨ أيار ٢٠٢٧",
    venueAr: "البصرة · دار المرجان",
    number: "06",
    status: "preview",
  },
  {
    id: "palm-and-gold",
    nameAr: "ورد الشناشيل",
    category: "heritage",
    categoryAr: "تراثية",
    artwork: "palm",
    shortDescription: "ورد مغبر وخطوط شناشيل خفيفة ولمسات قصدير.",
    description:
      "تحية بصرية لورد الشناشيل، بتكوين غير متماثل يمنح القالب شخصية فنية. ألوانه مستمدة من الورد المغبر واللؤلؤ والقصدير، بدفء يناسب الدعوات العائلية.",
    names: ["نور", "مصطفى"],
    dateAr: "الجمعة، ٢٥ حزيران ٢٠٢٧",
    venueAr: "كربلاء · بيت النخيل",
    number: "07",
    status: "preview",
  },
  {
    id: "mirrors-arch",
    nameAr: "مرايا الشناشيل",
    category: "modern",
    categoryAr: "عصرية",
    artwork: "mirror",
    shortDescription: "قوس معماري مبسّط وفراغات مدروسة وهادئة.",
    description:
      "قالب اختزالي يعتمد على جمال القوس العربي وتكراره كمرايا معمارية. مساحات واسعة، حواف دقيقة، وهرمية واضحة للأسماء والموعد والمكان.",
    names: ["سارة", "يوسف"],
    dateAr: "الخميس، ٢ أيلول ٢٠٢٧",
    venueAr: "النجف · قاعة مرايا",
    number: "08",
    status: "preview",
  },
  {
    id: "golden-noor",
    nameAr: "نور العصر",
    category: "modern",
    categoryAr: "عصرية",
    artwork: "noor",
    shortDescription: "ضوء عصر رفيع وتكوين احتفالي معاصر.",
    description:
      "تكوين ضوئي يلتقي عند أسماء العروسين، مستوحى من نور العصر المتسلل عبر الشناشيل. عصري وهادئ، ويحافظ على أصالة التفاصيل والراحة البصرية.",
    names: ["رنا", "أحمد"],
    dateAr: "الجمعة، ١٥ تشرين الأول ٢٠٢٧",
    venueAr: "الموصل · ديوان نور",
    number: "09",
    status: "preview",
  },
];

export function getTemplate(id: string): InvitationTemplate | undefined {
  return invitationTemplates.find((template) => template.id === id);
}
