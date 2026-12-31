export type ArtworkVariant =
  | "baghdad"
  | "jasmine"
  | "arabesque"
  | "palm"
  | "mirror"
  | "noor"
  | "document";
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
   * «الوثيقة» is QIRA's first/only finished signature template.
   * The other six are early previews still in development, not
   * finished templates — copy must say so wherever they appear.
   */
  status: "signature" | "preview";
  /**
   * Packages this template is offered with. Omitted = all packages.
   * «الوثيقة» signs the guest by name from their private link, so it is
   * Premium/Royal only; Starter is one shared link (guest writes their
   * name when confirming RSVP, so no pre-written name to sign).
   */
  availableIn?: readonly ("starter" | "premium" | "royal")[];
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
      "قالب قِرى الأول: الدعوة وثيقة قران فاخرة على ورق قطني، تُكتب بنودها بالحبر بندًا بندًا، ويوقّع العروسان، وينضغط ختم قِرى، وآخر بند لضيفك يوقّعه بإصبعه شاهدًا على الحكاية. اسم كل ضيف مكتوب في وثيقته من رابطه الخاص، لذا يتوفر مع باقتي مميزة وملكية.",
    names: ["ليان", "عمر"],
    dateAr: "الأحد، ١٨ نيسان ٢٠٢٧",
    venueAr: "بغداد · قصر الأصالة",
    number: "01",
    status: "signature",
    availableIn: ["premium", "royal"],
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
    number: "02",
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
    number: "03",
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
    number: "04",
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
    number: "05",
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
    number: "06",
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
    number: "07",
    status: "preview",
  },
];

export function getTemplate(id: string): InvitationTemplate | undefined {
  return invitationTemplates.find((template) => template.id === id);
}
