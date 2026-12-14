export type ArtworkVariant = "baghdad" | "jasmine" | "arabesque" | "palm" | "mirror" | "noor";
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
}

export const templateCategories: readonly TemplateCategory[] = [
  { id: "all", nameAr: "جميع القوالب" },
  { id: "heritage", nameAr: "تراثية" },
  { id: "classic", nameAr: "كلاسيكية" },
  { id: "modern", nameAr: "عصرية" },
  { id: "royal", nameAr: "ملكية" },
];

export const invitationTemplates: readonly InvitationTemplate[] = [
  {
    id: "baghdad-night",
    nameAr: "ليلة في بغداد",
    category: "heritage",
    categoryAr: "تراثية",
    artwork: "baghdad",
    shortDescription: "أقواس بغدادية ونقوش ذهبية على أخضر عميق.",
    description: "قالب يستعيد دفء الديوانيات البغدادية بأقواس متوازنة ونجمة ثمانية مرسومة خصيصاً لقِرى. تفاصيله الذهبية هادئة، ومساحاته مصممة لتبقى أسماؤكما في قلب الدعوة.",
    names: ["ليان", "عمر"],
    dateAr: "الجمعة، ٢٠ كانون الأول ٢٠٢٦",
    venueAr: "بغداد · قصر الأصالة",
    number: "01",
  },
  {
    id: "jasmine-court",
    nameAr: "ديوان الياسمين",
    category: "classic",
    categoryAr: "كلاسيكية",
    artwork: "jasmine",
    shortDescription: "أغصان ياسمين رفيعة ومساحات عاجية مضيئة.",
    description: "تكوين نباتي أصلي مستوحى من الياسمين العراقي، بخطوط رشيقة تحيط بالدعوة دون أن تزاحمها. مناسب لمن يحب الكلاسيكية الهادئة والتفاصيل القريبة من الطبيعة.",
    names: ["زينب", "علي"],
    dateAr: "الخميس، ١٢ آذار ٢٠٢٧",
    venueAr: "أربيل · حدائق الياسمين",
    number: "02",
  },
  {
    id: "arabesque-legacy",
    nameAr: "أرابيسك",
    category: "royal",
    categoryAr: "ملكية",
    artwork: "arabesque",
    shortDescription: "زخارف هندسية متداخلة بروح عربية معاصرة.",
    description: "شبكة أرابيسك أصلية مبنية على المربع والنجمة الثمانية، تتكرر بإيقاع دقيق حول النص. حضور فخم بلا مبالغة، مع تباين واضح للقراءة على شاشات الهاتف.",
    names: ["مريم", "حسن"],
    dateAr: "السبت، ٨ أيار ٢٠٢٧",
    venueAr: "البصرة · دار المرجان",
    number: "03",
  },
  {
    id: "palm-and-gold",
    nameAr: "نخيل وذهب",
    category: "heritage",
    categoryAr: "تراثية",
    artwork: "palm",
    shortDescription: "سعف نخيل مرسوم بخطوط خفيفة ولمسات ترابية.",
    description: "تحية بصرية للنخلة العراقية، بأوراق منحنية وتكوين غير متماثل يمنح القالب شخصية فنية. ألوانه مستمدة من السعف والرمل والذهب، بدفء يناسب الدعوات العائلية.",
    names: ["نور", "مصطفى"],
    dateAr: "الجمعة، ٢٥ حزيران ٢٠٢٧",
    venueAr: "كربلاء · بيت النخيل",
    number: "04",
  },
  {
    id: "mirrors-arch",
    nameAr: "مرايا",
    category: "modern",
    categoryAr: "عصرية",
    artwork: "mirror",
    shortDescription: "قوس معماري مبسّط وفراغات مدروسة وهادئة.",
    description: "قالب اختزالي يعتمد على جمال القوس العربي وتكراره كمرايا معمارية. مساحات واسعة، حواف دقيقة، وهرمية واضحة للأسماء والموعد والمكان.",
    names: ["سارة", "يوسف"],
    dateAr: "الخميس، ٢ أيلول ٢٠٢٧",
    venueAr: "النجف · قاعة مرايا",
    number: "05",
  },
  {
    id: "golden-noor",
    nameAr: "نور",
    category: "modern",
    categoryAr: "عصرية",
    artwork: "noor",
    shortDescription: "شعاعات ذهبية رفيعة وتكوين احتفالي معاصر.",
    description: "تكوين إشعاعي يلتقي عند أسماء العروسين، مستوحى من النور المتسلل عبر المشربيات. عصري وجريء، ويحافظ على أصالة التفاصيل والراحة البصرية.",
    names: ["رنا", "أحمد"],
    dateAr: "الجمعة، ١٥ تشرين الأول ٢٠٢٧",
    venueAr: "الموصل · ديوان نور",
    number: "06",
  },
];

export function getTemplate(id: string): InvitationTemplate | undefined {
  return invitationTemplates.find((template) => template.id === id);
}
