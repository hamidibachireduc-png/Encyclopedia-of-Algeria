import {ArchiveItem} from '../types/history';

export const ARCHIVE_ITEMS: ArchiveItem[] = [
  {
    id: 'arc-medracen',
    accessionCode: 'ARC-NUM-001',
    title: 'ضريح إيمدغاسن الملكي',
    eraId: 'numidia',
    eraLabel: 'نوميديا القديمة',
    category: 'monument',
    categoryLabel: 'معلم أثري',
    dateLabel: 'القرن 3 ق.م',
    provenance: 'ولاية باتنة — سهول المعذر',
    summary:
      'أقدم ضريح ملكي أمازيغي محفوظ في شمال إفريقيا، يجمع بين القبة المخروطية المدرجة والرواق المزيّن بستين عموداً دورياً.',
    excerpt:
      'تشير الحفريات والدراسات الهندسية إلى أن إيمدغاسن سبق الضريح الموريطاني (قبر الرومية) بنحو قرنين، ويمثل تتويجاً لتقنية البناء الحجري الضخم عند الملوك النوميديين.',
    imageUrl: '/src/assets/images/era_numidia_medracen_1796421182228.jpg',
    linkedMarkerId: 'medracen-monument',
  },
  {
    id: 'arc-sallust',
    accessionCode: 'ARC-NUM-004',
    title: 'حرب يوغرطة — شهادة سالوستيوس',
    eraId: 'numidia',
    eraLabel: 'نوميديا القديمة',
    category: 'historiography',
    categoryLabel: 'مصدر تاريخي',
    dateLabel: '41 ق.م',
    provenance: 'التوثيق الكلاسيكي لشمال إفريقيا',
    summary:
      'النص اللاتيني الأساسي الذي يؤرخ لصراع الملك يوغرطة مع روما ويصف جغرافية نوميديا ومؤسساتها العسكرية.',
    excerpt:
      '«كان يوغرطة سريع الفهم، جريء اليد، يُجيد ركوب الخيل والمبارزة، ويفوق أقرانه في الشجاعة وممارسة الصيد في جبال نوميديا، حتى أحبه جميع القادة والجنود».',
    linkedMarkerId: 'muthul-battle',
  },
  {
    id: 'arc-tassili',
    accessionCode: 'ARC-NUM-009',
    title: 'لوحات طاسيلي ناجر الصخرية ونقوش التيفيناغ',
    eraId: 'numidia',
    eraLabel: 'نوميديا القديمة',
    category: 'monument',
    categoryLabel: 'معلم أثري',
    dateLabel: 'الألفية السادسة – الأولى ق.م',
    provenance: 'جانت — أقصى الجنوب الشرقي',
    summary:
      'أكبر متحف مفتوح للفن الصخري في العالم، يوثّق حقب الصحراء الخضراء وتدجين الأبقار وعربات الخيل الليبية القديمة.',
    excerpt:
      'تتيح الطبقات التصويرية في جبارين وسيفار قراءة التحول المناخي والبيئي في الصحراء الجزائرية وتواصلها الثقافي مع الشمال.',
    imageUrl: '/src/assets/images/era_tassili_sahara_heritage_1796421181257.jpg',
    linkedMarkerId: 'tassili-prehistory',
  },
  {
    id: 'arc-mansourah',
    accessionCode: 'ARC-ISL-012',
    title: 'مسجد وبوابة المنصورة التاريخية',
    eraId: 'islamic-states',
    eraLabel: 'الدول الإسلامية الوسيطة',
    category: 'monument',
    categoryLabel: 'معلم أثري',
    dateLabel: '1303 م',
    provenance: 'تلمسان — المغرب الأوسط',
    summary:
      'منارة وباب أثري فريد يوثّق الصمود الزياني خلال الحصار المريني الطويل لمدينة تلمسان المحروسة.',
    excerpt:
      'تتميّز البوابة المنقوشة بالحجر المنحوت بعمق معماري يجمع بين التقاليد الأندلسية والتقنية الزيانية المحلية في الزخرفة الهندسية.',
    imageUrl: '/src/assets/images/era_tlemcen_mansourah_arch_1796421183355.jpg',
    linkedMarkerId: 'tlemcen-zayyanid',
  },
  {
    id: 'arc-ibn-khaldun',
    accessionCode: 'ARC-ISL-018',
    title: 'تاريخ بني عبد الواد في كتاب العبر لابن خلدون',
    eraId: 'islamic-states',
    eraLabel: 'الدول الإسلامية الوسيطة',
    category: 'historiography',
    categoryLabel: 'مصدر تاريخي',
    dateLabel: '1375 — 1382 م',
    provenance: 'قلعة بني سلامة (فرندة، تيارت)',
    summary:
      'ألّف العلامة عبد الرحمن بن خلدون «المقدمة» وشرع في «كتاب العبر» أثناء إقامته في قلعة بني سلامة بالجزائر.',
    excerpt:
      '«وأقمت بها أربعة أعوام متخلّياً عن الشواغل كلها، وشرعت في تأليف هذا الكتاب، وأنا مقيم بها، فأكملت المقدمة منه على ذلك النحو الغريب الذي اهتديت إليه في تلك الخلوة».',
    linkedMarkerId: 'tahert-capital',
  },
  {
    id: 'arc-casbah',
    accessionCode: 'ARC-OTT-021',
    title: 'قصور وقصبة الجزائر التاريخية',
    eraId: 'ottoman-regency',
    eraLabel: 'إيالة الجزائر',
    category: 'monument',
    categoryLabel: 'معلم أثري',
    dateLabel: 'القرن 16 — 18 م',
    provenance: 'الجزائر العاصمة — حي القصبة',
    summary:
      'نسيج عمراني متوسطي فريد يضم قصر الداي (دار السلطان) وقصر مصطفى باشا ودار عزيزة والجامع الجديد.',
    excerpt:
      'صُمّمت أزقة القصبة المنحدرة لكي تتكيّف مع المناخ البحري وتؤمن الدفاع الحضري، مع أفنية داخلية مفتوحة على السماء ومزدانة بالزليج.',
    imageUrl: '/src/assets/images/era_casbah_algiers_ottoman_1796421182825.jpg',
    linkedMarkerId: 'algiers-casbah',
  },
  {
    id: 'arc-us-algiers-treaty',
    accessionCode: 'ARC-OTT-025',
    title: 'معاهدة السلم والصداقة الجزائرية الأمريكية',
    eraId: 'ottoman-regency',
    eraLabel: 'إيالة الجزائر',
    category: 'treaty',
    categoryLabel: 'معاهدة وبيان',
    dateLabel: '5 سبتمبر 1795 م',
    provenance: 'ديوان قصر القصبة — الجزائر',
    summary:
      'وثيقة دولية موقّعة بين الداي حسن باشا ومندوبي الولايات المتحدة، تنظم الملاحة التجارية في المتوسط والأطلسي.',
    excerpt:
      'تضمنت المعاهدة 22 مادة تحفظ حقوق السفن والبحارة وتثبت الاعتراف المتبادل بالسيادة البحرية لإيالة الجزائر.',
    linkedMarkerId: 'algiers-casbah',
  },
  {
    id: 'arc-tafna-treaty',
    accessionCode: 'ARC-EMR-031',
    title: 'معاهدة التافنة التأسيسية',
    eraId: 'emir-abdelkader',
    eraLabel: 'دولة الأمير عبد القادر',
    category: 'treaty',
    categoryLabel: 'معاهدة وبيان',
    dateLabel: '30 ماي 1837 م',
    provenance: 'وادي التافنة — تلمسان',
    summary:
      'اتفاقية دبلوماسية كرّست سيطرة دولة الأمير عبد القادر على أقاليم وهران والتيطري والوسط، مما أتاح له تطوير الإدارة والمصانع.',
    excerpt:
      'استثمر الأمير فترة الهدنة لتقوية حاميات تاقدمت وبوغار وبسكرة، وتنظيم القضاء والضرائب وإنشاء مكتبة الدولة.',
    linkedMarkerId: 'tagdempt-capital',
  },
  {
    id: 'arc-constantine-history',
    accessionCode: 'ARC-EMR-034',
    title: 'مذكرات الحاج أحمد باي قسنطينة',
    eraId: 'emir-abdelkader',
    eraLabel: 'دولة الأمير عبد القادر',
    category: 'historiography',
    categoryLabel: 'مصدر تاريخي',
    dateLabel: '1848 م',
    provenance: 'قسنطينة والأوراس',
    summary:
      'شهادة مباشرة لآخر بايات قسنطينة حول معركة الدفاع عن المدينة سنة 1836–1837 وحرب الاستنزاف في جبال الأوراس.',
    excerpt:
      '«عزمت على الدفاع عن قسنطينة حتى آخر طلقة، وشاركت النساء والعلماء والأهالي في حماية الأسوار ودحر الجيش الغازي عند منعرج المنصورة».',
    imageUrl: '/src/assets/images/hero_algeria_cirta_archival_1796421181286.jpg',
    linkedMarkerId: 'constantine-siege',
  },
  {
    id: 'arc-mili-history',
    accessionCode: 'ARC-RES-041',
    title: 'تاريخ الجزائر في القديم والحديث — مبارك الميلي',
    eraId: 'popular-resistance',
    eraLabel: 'المقاومة والحركة الوطنية',
    category: 'historiography',
    categoryLabel: 'مصدر تاريخي',
    dateLabel: '1928 — 1932 م',
    provenance: 'المطبعة الجزائرية الإسلامية — قسنطينة',
    summary:
      'أول موسوعة تاريخية حديثة بالعربية تؤرخ لتواصل الأمة الجزائرية عبر العصور في مواجهة مدرسة التزييف الاستعمارية.',
    excerpt:
      '«إن أمة لها ماض مجيد وتاريخ تليد في العمران والسيادة والعلم لا يمكن أن تذوب في غيرها، وتاريخها هو سلاح وعيها الأول».',
    linkedMarkerId: 'setif-may-1945',
  },
  {
    id: 'arc-november-1',
    accessionCode: 'ARC-REV-051',
    title: 'بيان أول نوفمبر 1954',
    eraId: 'liberation-revolution',
    eraLabel: 'ثورة التحرير',
    category: 'treaty',
    categoryLabel: 'معاهدة وبيان',
    dateLabel: '1 نوفمبر 1954 م',
    provenance: 'إغيل إيمولا — الولاية الثالثة التاريخية',
    summary:
      'الوثيقة الدستورية والسياسية الأولى لثورة التحرير الوطني التي أعلنت أهداف الثورة وشروط التفاوض المبدئية.',
    excerpt:
      '«أيها الشعب الجزائري، أيها المناضلون من أجل القضية الوطنية... إن هدفنا هو الاستقلال الوطني بواسطة إقامة الدولة الجزائرية الديمقراطية الاجتماعية ذات السيادة».',
    linkedMarkerId: 'ighil-imoula-nov1',
  },
  {
    id: 'arc-soummam-platform',
    accessionCode: 'ARC-REV-054',
    title: 'وثيقة مؤتمر الصومام',
    eraId: 'liberation-revolution',
    eraLabel: 'ثورة التحرير',
    category: 'treaty',
    categoryLabel: 'معاهدة وبيان',
    dateLabel: '20 أوت 1956 م',
    provenance: 'إيغري أوزلاقن — وادي الصومام (بجاية)',
    summary:
      'الميثاق التنظيمي الشامل الذي رسم حدود الولايات الست التاريخية وهيكلة جيش التحرير الوطني ومؤسسات القيادة الجماعية.',
    excerpt:
      '«إن الثورة الجزائرية ثورة منظمة تستند إلى شعب واعٍ، وتقر القيادة الجماعية وأولوية الداخل على الخارج والسياسي على العسكري».',
    linkedMarkerId: 'soummam-congress-1956',
  },
];
