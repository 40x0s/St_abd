/* ============================================================
   MODULE 3 — Packed Malware Anatomy
   A Forensics Guide to Obfuscation and Reverse Engineering (13 slides)
   ============================================================ */
window.MODULES = window.MODULES || [];

window.MODULES.push({
id: 'packed',
icon: '📦',
color: 'gold',
title: {ar:'تشريح البرمجيات الخبيثة المعبأة — دليل جنائي للتعتيم والهندسة العكسية', en:'The Anatomy of Packed Malware — A Forensics Guide to Obfuscation and Reverse Engineering'},
tagline: {ar:'لماذا تُعبأ البرمجيات الخبيثة؟ البنية الثلاثية (Packer/Stub/Payload)، نماذج التنفيذ، تصنيف التعتيم، ترسانة الحزم، وكيفية كشفها وتفكيكها.',
         en:'Why malware is packed: the three-pillar architecture (Packer/Stub/Payload), execution models, obfuscation taxonomy, the packer arsenal, and how to detect and unpack it.'},
instructor: {ar:'م. عبدالكريم الباشيري', en:'Eng. Abdulkareem AlBashiri'},

lessons: [

/* ---------- Slide 1 ---------- */
{
id:'pack-1',
title:{ar:'الافتتاحية: طبقات الملف المعبأ', en:'Packed Malware Anatomy — Title & Layer Diagram'},
blocks:[
 {type:'p',
  ar:'مخطط الغلاف يرسم "البصلة الخبيثة" — ملف PE معبأ يحمل طبقات متعددة حول النواة الخبيثة المخفية:', en:'The cover diagram draws the "malicious onion" — a packed PE file carrying multiple layers around the hidden malicious core:'},
 {type:'ul', items:[
   {ar:'<span class="term">PE Header</span> (ترويسة PE) و <span class="term">Section Table</span> (جدول الأقسام) — الهيكل الخارجي للملف.', en:'PE Header and Section Table — the file\'s outer structure.'},
   {ar:'<span class="term">TLS Callback</span> — يُنفذ قبل نقطة الدخول، ويستخدمه المهاجمون للتخفي.', en:'TLS Callback — runs before the entry point; abused by attackers for stealth.'},
   {ar:'<b>طبقات التعتيم OBFUSCATION LAYERS</b> تحيط بالحمولة: حمولة معتمة (Obfuscated Payload) + مفتاح تشفير (Encryption Key XOR/AES) + روتين فك التشفير (Decryption Routine).', en:'OBFUSCATION LAYERS wrap the payload: obfuscated payload + encryption key (XOR/AES) + decryption routine.'},
   {ar:'<b>جدول الاستيراد الديناميكي DYNAMIC IMPORT TABLE</b> — يحل أسماء الدوال وقت التشغيل.', en:'DYNAMIC IMPORT TABLE — resolves function names at runtime.'},
   {ar:'<b>مصائد مكافحة التنقيح ANTI-DEBUGGING TRAPS</b> — فخاخ تكشف المصححات.', en:'ANTI-DEBUGGING TRAPS — traps that detect debuggers.'},
   {ar:'في القلب: <b>HIDDEN MALICIOUS CORE</b> (النواة الخبيثة المخفية).', en:'At the core: the HIDDEN MALICIOUS CORE.'},
   {ar:'واجهات برمجية يستخدمها الغلاف: <span class="term">VirtualAlloc</span>, <span class="term">GetProcAddress</span>, <span class="term">LoadLibrary</span> — ثلاثي الحل الديناميكي الشهير.', en:'APIs used by the wrapper: VirtualAlloc, GetProcAddress, LoadLibrary — the famous dynamic-resolution trio.'},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 هذا المخطط هو "خريطة المقرر": احفظ الثلاثي <b>LoadLibrary + GetProcAddress + VirtualAlloc</b> — ستعود إليه في محاضرة Static Triage كعلامة حمراء على التعبئة!',
  en:'This diagram is the module map: memorize the trio LoadLibrary + GetProcAddress + VirtualAlloc — it returns in the Static Triage lecture as the red flag of packing!'},
]
},

/* ---------- Slide 2 ---------- */
{
id:'pack-2',
title:{ar:'التجميع مطلوب على جهاز الضحية', en:'Assembly Required on the Victim\'s Machine'},
blocks:[
 {type:'quote',
  ar:'البرمجية الخبيثة المعبأة لا تبدو بشكلها الحقيقي ولا تؤدي وظيفتها المقصودة أثناء النقل (during transit).',
  en:'Packed malware does not look like its true form or perform its intended function during transit.'},
 {type:'p', ar:'التشبيه الرسمي في الشريحة — الأثاث المفكك (flat-pack furniture): مثل الأثاث المسطح، تصل القطع مفككة، وتحتاج تعليمات محددة (الـ Stub) لتجميع الحمولة في تهديد يعمل مباشرة على الجهاز المستهدف:', en:'The official analogy — flat-pack furniture: it arrives in pieces and requires a specific set of instructions (the stub) to assemble the payload into a functioning threat directly on the target host:'},
 {type:'cols', cols:[
   {cls:'vs-green', title:{ar:'📦 البرمجية المعبأة (أثناء النقل)', en:'PACKED MALWARE'}, items:[
     {ar:'شكل معتم/مشفر (Obfuscated/Encoded Form).', en:'Obfuscated/Encoded Form.'},
     {ar:'مكونات: <span class="term">MALWARE_PAYLOAD.bOX</span> (الحمولة) + <span class="term">STUB_INSTRUCTIONS.pdf</span> (تعليمات التجميع).', en:'Parts: MALWARE_PAYLOAD.bOX + STUB_INSTRUCTIONS.pdf.'},
   ]},
   {cls:'vs-red', title:{ar:'😈 البرمجية غير المعبأة (بعد التجميع)', en:'UNPACKED MALWARE'}, items:[
     {ar:'تهديد يعمل بكامل وظيفته (Functioning Threat).', en:'Functioning Threat.'},
     {ar:'التجميع يتم <b>على جهاز الضحية</b> (Assembly on Victim Host).', en:'Assembly on Victim Host.'},
   ]},
 ]},
 {type:'note', kind:'confusing',
  ar:'لماذا هذا التصميم الذكي؟ لأن ملف التهديد "الحقيقي" يظهر فقط لحظة التنفيذ على جهاز الضحية — أما أثناء النقل (بريد، تحميل، USB) فهو مجرد صندوق أجزاء لا تعرفه أدوات الفحص.',
  en:'Why this clever design? The "real" threat only appears at execution time on the victim host — during transit (email, download, USB) it is just a box of parts that scanners do not recognize.'},
]
},

/* ---------- Slide 3 ---------- */
{
id:'pack-3',
title:{ar:'دوافع المهاجم للتعتيم', en:'The Threat Actor\'s Motivation for Obfuscation'},
blocks:[
 {type:'p', ar:'ثلاثة دوافع أساسية، مع الأرقام من الشريحة: حمولة أصلية 10MB ببصمة 0xABC123، بعد التعبئة 500KB ببصمة 0xDEF456:', en:'Three core motivations, with the slide numbers: original payload 10MB with hash 0xABC123; after packing, 500KB with hash 0xDEF456:'},
 {type:'cards', cards:[
   {t:{ar:'🕵️ التهرب من التوقيعات', en:'Evade Signatures'}, d:{ar:'التعبئة تغير <b>Hash</b> الملف. إذا كانت البصمة الجديدة غائبة عن مكتبة توقيعات <span class="term">EDR</span> أو مضاد الفيروسات، تتجاوز البرمجية <b>الكشف الاستاتيكي</b> (Static Detection). <span class="term">0xABC123</span> → <span class="term">0xDEF456</span>', en:'Packing changes the file hash. If the new hash is absent from an EDR or Antivirus signature library, the malware bypasses static detection. 0xABC123 → 0xDEF456'}},
   {t:{ar:'🏖️ تعطيل صناديق الرمل', en:'Disrupt Sandboxes'}, d:{ar:'الحزم المتقدمة تستخدم <b>فحوصات بيئة (Environment Checks)</b> تمنع الـ Stub من فك ضغط الحمولة داخل بيئات التحليل الآلية (Sandboxes).', en:'Advanced packers use environment checks to prevent the stub from decompressing the payload inside automated analysis environments.'}},
   {t:{ar:'🚀 تحسين التوصيل', en:'Optimize Delivery'}, d:{ar:'مثل ضغط الملفات القياسي، التعبئة تقلص الحجم الإجمالي (10MB → 500KB) فيسهل إيصال الحمولة الأولى عبر الشبكات.', en:'Like standard file compression, packing shrinks the overall file size (10MB → 500KB), making the initial payload easier to deliver across networks.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 احفظ الثلاثية: <b>Evade Signatures (تغيير Hash)</b> + <b>Disrupt Sandboxes (فحوصات بيئة)</b> + <b>Optimize Delivery (تصغير الحجم)</b> — سؤال "لماذا يعبأ المهاجمون؟" جوابه هذه الثلاثة دائماً.',
  en:'Memorize the trio: Evade Signatures (hash change) + Disrupt Sandboxes (environment checks) + Optimize Delivery (size reduction) — the answer to "why do attackers pack?" is always these three.'},
]
},

/* ---------- Slide 4 ---------- */
{
id:'pack-4',
title:{ar:'الأعمدة الثلاثة لمعمارية التعبئة', en:'The Three Pillars of the Packing Architecture'},
blocks:[
 {type:'flow', steps:[
   {t:{ar:'1) الـ Packer (أداة التعبئة)', en:'The Packer'}, d:{ar:'البرنامج الذي يستخدمه المؤلف <b>لضغط أو تشفير</b> البرمجية الخبيثة. <b>يبقى مع المؤلف ولا يصل للضحية أبداً</b> (REMAINS_WITH_AUTHOR).', en:'The program the author uses to compress or encrypt the malware. It remains with the author and is never delivered to the victim.'}},
   {t:{ar:'2) الـ Stub (الغلاف)', en:'The Stub (Wrapper)'}, d:{ar:'جزء صغير من الكود يُلحق بالملف التنفيذي. <b>يوجه جهاز الضحية كيف يفك التعبئة</b> (unpack the file). <b>لا يمكن تعبئته هو نفسه</b> (It cannot be packed itself).', en:'A small portion of code attached to the executable. It instructs the victim\'s host on how to unpack the file. It cannot be packed itself.'}},
   {t:{ar:'3) الملف التنفيذي المعبأ', en:'The Packed Executable'}, d:{ar:'الحمولة المضغوطة أو المشفرة التي <b>تنفذ النشاط الخبيث</b> بمجرد فك التعبئة (once unpacked).', en:'The compressed or encrypted payload that carries out the malicious activity once unpacked.'}},
 ]},
 {type:'note', kind:'confusing',
  ar:'تشبيه يثبتها: الـ Packer = ماكينة تغليف في مصنع المؤلف (لا تغادر المصنع). الـ Stub = ورقة تعليمات التركيب الملصقة على الصندوق (تسافر مع المنتج). الـ Packed Executable = المنتج نفسه داخل الصندوق.',
  en:'Analogy: Packer = the wrapping machine in the author\'s factory (never leaves). Stub = the assembly instruction sheet glued to the box (travels with the product). Packed Executable = the product itself inside the box.'},
]
},

/* ---------- Slide 5 ---------- */
{
id:'pack-5',
title:{ar:'تشريح التنفيذ على الجهاز', en:'Anatomy of Execution on the Host'},
blocks:[
 {type:'flow', steps:[
   {t:{ar:'الخطوة 1: تنفيذ المضيف (Host Execution)', en:'Step 1: Host Execution'}, d:{ar:'الضحية <b>يشغل الملف التنفيذي المعبأ دون قصد</b> (unwittingly runs the packed executable).', en:'The victim unwittingly runs the packed executable file.'}},
   {t:{ar:'الخطوة 2: تفعيل الـ Stub (Stub Activation)', en:'Step 2: Stub Activation'}, d:{ar:'الـ Stub المفكك ينفذ التعليمات الأولية: <b>فحوصات مكافحة التحليل (Anti-Analysis Checks) وتحقيقات بيئية (Environmental Verifications)</b>.', en:'The decompression stub executes initial instructions, running anti-analysis checks and environmental verifications.'}},
   {t:{ar:'الخطوة 3: فك الضغط (Decompression)', en:'Step 3: Decompression'}, d:{ar:'الـ Stub يحدد ويفك ضغط/تشفير <b>الأقسام المخفية داخل الملف المعبأ</b> (hidden sections).', en:'The stub locates and decompresses or decrypts the hidden sections within the packed file.'}},
   {t:{ar:'الخطوة 4: تنفيذ الحمولة (Payload Execution)', en:'Step 4: Payload Execution'}, d:{ar:'التحكم ينتقل إلى <b>نقطة الدخول الأصلية (Original Entry Point)</b>، وتنفذ التعليمات الخبيثة غير المعبأة.', en:'Control is transferred to the original entry point, and the unpacked malicious instructions execute.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 احفظ الترتيب: <b>Host Execution → Stub Activation → Decompression → Payload Execution</b>. ومصطلح <b>OEP (Original Entry Point)</b> — نقطة الدخول الأصلية — هو الهدف الذي يبحث عنه المحلل عند التفكيك.',
  en:'Memorize the order: Host Execution → Stub Activation → Decompression → Payload Execution. And the term OEP (Original Entry Point) — the analyst\'s target when unpacking.'},
]
},

/* ---------- Slide 6 ---------- */
{
id:'pack-6',
title:{ar:'نموذجا التنفيذ المختلفان', en:'Two Distinct Execution Models'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'💾 في المكان (داخل الذاكرة)', en:'In-Place (In-Memory)'}, items:[
     {ar:'الـ Packer ينفذ فك ضغط <b>في المكان نفسه</b> (in-place decompression).', en:'The packer performs an in-place decompression.'},
     {ar:'الكود المفكوك <b>يتمدد في نفس موقع الذاكرة الذي حُمّل فيه بالضبط</b>.', en:'The decompressed code expands into the exact same memory location where it was loaded.'},
     {ar:'التحكم ينتقل للتطبيق <b>كلياً داخل الذاكرة</b> — لا شيء يكتب على القرص.', en:'Control transfers to the application entirely in memory.'},
   ]},
   {cls:'vs-gold', title:{ar:'📝 الكتابة إلى القرص', en:'Write-to-Disk'}, items:[
     {ar:'الـ Stub المفكك يكتب التطبيق المفكوك <b>إلى نظام الملفات</b> (file system).', en:'The decryption stub writes the decompressed application out to the file system.'},
     {ar:'التحكم ينتقل إلى التطبيق الجديد المكتوب <b>عبر استدعاءات API عادية</b>.', en:'Control is then transferred to the newly written application via normal API calls.'},
   ]},
 ]},
 {type:'note', kind:'confusing',
  ar:'لماذا يهم الفرق؟ لأن طريقة الكشف تختلف: نموذج الذاكرة لا يترك أثراً على القرص (يلزمه Memory Dumping لاستخراجه)، بينما نموذج القرص يترك ملفاً جديداً يمكن التقاطه بأدوات مراقبة الملفات.',
  en:'Why does the difference matter? Detection differs: the in-memory model leaves no disk trace (needs memory dumping), while the disk model drops a new file that file-monitoring tools can catch.'},
]
},

/* ---------- Slide 7 ---------- */
{
id:'pack-7',
title:{ar:'تصنيف التعتيم: الإضافات (Extensions)', en:'Taxonomy of Obfuscation: Extensions'},
blocks:[
 {type:'quote',
  ar:'الحزم الثنائية (Binary Packers) تعدّل البيانات الأصلية وتنفذ كود حزم إضافي. وهذا يأخذ ثلاثة أشكال رئيسية:',
  en:'Binary packers alter original data and execute extra packer code. This takes three primary forms:'},
 {type:'cards', cards:[
   {t:{ar:'🗜️ الضواغط COMPRESSORS', en:'COMPRESSORS'}, d:{ar:'مصممة <b>لتقليل حجم البيانات الأصلية فقط</b> (reduce original data size). الخوارزميات: <span class="term">aPLib</span>, <span class="term">LZMA</span>, <span class="term">NRV</span>, <span class="term">JCALG1</span>.', en:'Designed purely to reduce original data size. Algorithms: aPLib, LZMA, NRV, JCALG1.'}},
   {t:{ar:'🛡️ الحماة PROTECTORS', en:'PROTECTORS'}, d:{ar:'مصممة <b>لتصعيب الهندسة العكسية عبر إجراءات مضادة نشطة</b> (active countermeasures). التقنيات: <span class="term">Anti-debugging</span>, <span class="term">Anti-VM</span>, <span class="term">Checksums</span> (<span class="term">CRC32</span>, <span class="term">MD5</span>).', en:'Designed to make reverse engineering harder through active countermeasures. Techniques: Anti-debugging, Anti-VM, Checksums (CRC32, MD5).'}},
   {t:{ar:'🔐 المشفرات CRYPTORS', en:'CRYPTORS'}, d:{ar:'تشفّر البيانات الأصلية <b>لإخفاء محتوياتها تماماً</b> (hide its contents entirely). الخوارزميات: <span class="term">XOR</span>, <span class="term">RC4</span>, <span class="term">AES</span>, <span class="term">Blowfish</span>.', en:'Crypt the original data to hide its contents entirely. Algorithms: XOR, RC4, AES, Blowfish.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 احفظ المصفوفة: <b>Compressors = حجم (aPLib/LZMA/NRV/JCALG1) · Protectors = حماية (Anti-Debug/Anti-VM/CRC32/MD5) · Cryptors = إخفاء (XOR/RC4/AES/Blowfish)</b>. سؤال شائع: "XOR تابعة لأي فئة؟" → Cryptors.',
  en:'Memorize the matrix: Compressors = size (aPLib/LZMA/NRV/JCALG1) · Protectors = defense (Anti-Debug/Anti-VM/CRC32/MD5) · Cryptors = hiding (XOR/RC4/AES/Blowfish). Common question: "XOR belongs to which class?" → Cryptors.'},
]
},

/* ---------- Slide 8 ---------- */
{
id:'pack-8',
title:{ar:'تصنيف التعتيم: التحويلات (Transformations)', en:'Taxonomy of Obfuscation: Transformations'},
blocks:[
 {type:'quote',
  ar:'على عكس الإضافات، التحويلات تعيد كتابة الكود الأصلي بالكامل — وتمثل <b>أعلى درجات صعوبة التحليل</b> (the highest tier of analysis difficulty).',
  en:'Unlike extensions, transformations rewrite the original code entirely, representing the highest tier of analysis difficulty.'},
 {type:'p', ar:'من الكود الأصلي عبر محرك التحوير (Mutater Engine) إلى كود مُشكّل (Morphed Code) — الكود نفسه مختلف شكلاً لكن الوظيفة مطابقة:', en:'From original code through the mutater engine to morphed code — different shape, same function:'},
 {type:'cols', cols:[
   {cls:'vs-red', title:{ar:'🖥️ المُظاهرون الافتراضيون Virtualizers', en:'Virtualizers'}, items:[
     {ar:'يحولون الثنائي الأصلي إلى <b>كود افتراضي (Virtual Code)</b> يتطلب <b>آلة افتراضية مدمجة</b> لتنفيذه.', en:'Turn the original binary into virtual code that requires an embedded virtual machine to execute.'},
     {ar:'<b>معالج الجهاز لا ينفذ التعليمات؛ الـ VM الخاص بالـ Packer هو من ينفذها</b> (The host CPU does not run the instructions; the packer\'s VM does).', en:'The host CPU does not run the instructions; the packer\'s VM does.'},
   ]},
   {cls:'vs-gold', title:{ar:'🧬 المُحَوِّرون Mutaters', en:'Mutaters'}, items:[
     {ar:'يغيرون بنية الكود مع الحفاظ على <b>نفس الوظيفة بالضبط</b> (the exact same function).', en:'Alter the code structure while maintaining the exact same function.'},
     {ar:'يتحقق عبر <b>إعادة التدفق (Reflowing)</b> و <b>تعدد الأشكال (Oligomorphism)</b>، فيضمن ألا يبدو الكود بنفس الشكل مرتين (never looks the same twice).', en:'Achieved through advanced reflowing and oligomorphism, ensuring the code never looks the same twice.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 الفرق الجوهري للاختبار: <b>Extensions تعدّل/تضيف حول الكود (يبقى الكود نفسه)</b>، بينما <b>Transformations تعيد كتابة الكود نفسه</b>. وVirtualizer = معالج وهمي ينفذ بدل المعالج الحقيقي.',
  en:'Key exam distinction: Extensions modify/add around the code (the code itself stays); Transformations rewrite the code itself. And a Virtualizer = a fake CPU executing instead of the real one.'},
]
},

/* ---------- Slide 9 ---------- */
{
id:'pack-9',
title:{ar:'ترسانة الحزم: الضواغط والمشفرات القياسية', en:'The Packer Arsenal: Standard Compressors & Cryptors'},
blocks:[
 {type:'table', head:{ar:['الأداة','الآلية','الملف التشخيصي'], en:['Tool','Mechanism','Diagnostic Profile']}, rows:[
   [{ar:'<span class="term">UPX</span>','en':'UPX'},{ar:'ضاغط مفتوح المصدر (Open-Source Compressor)', en:'Open-Source Compressor'},{ar:'<b>لا يتطلب ذاكرة نظام إضافية لفك الضغط</b> (Requires no additional system memory for decompression).', en:'Requires no additional system memory for decompression.'}],
   [{ar:'<span class="term">MPRESS</span>','en':'MPRESS'},{ar:'ضاغط برمجيات مجاني (Free Software Compressor)', en:'Free Software Compressor'},{ar:'صُمم أصلاً <b>لتقليل أوقات بدء التطبيقات</b> (decrease application start times).', en:'Originally designed to decrease application start times.'}],
   [{ar:'<span class="term">Exe Packer 2.300</span>','en':'Exe Packer 2.300'},{ar:'ضاغط قياسي (Standard Compressor)', en:'Standard Compressor'},{ar:'برنامج قديم كلاسيكي <b>لتعتيم الملفات الأساسي</b> (basic file obfuscation).', en:'Classic legacy software for basic file obfuscation.'}],
   [{ar:'<span class="term">MEW</span>','en':'MEW'},{ar:'خوارزمية LZMA', en:'LZMA Algorithm'},{ar:'محسّن خصيصاً <b>لضغط ملفات البرمجيات الخبيثة الأصغر</b> (smaller malware file compression).', en:'Optimized specifically for smaller malware file compression.'}],
   [{ar:'<span class="term">FSG</span>','en':'FSG'},{ar:'فك ضغط بالكتابة المباشرة (Direct-Write Decompression)', en:'Direct-Write Decompression'},{ar:'يستخدم حلقة بسيطة <b>تكتب البيانات مباشرة إلى الوجهة</b> (a straightforward loop writing data directly to destination).', en:'Uses a straightforward loop writing data directly to destination.'}],
   [{ar:'<span class="term">ExeStealth</span>','en':'ExeStealth'},{ar:'مشفّر مضاد للاختراق (Anti-Hacking Cryptor)', en:'Anti-Hacking Cryptor'},{ar:'يستخدم تعتيماً مجرباً وموثوقاً <b>لتشفير الملفات</b> (tried-and-true obfuscation to encrypt files).', en:'Utilizes tried-and-true obfuscation to encrypt files.'}],
 ]},
 {type:'note', kind:'tip',
  ar:'للحفظ: <b>UPX = لا ذاكرة إضافية · MPRESS = سرعة البدء · MEW = LZMA للملفات الخبيثة · FSG = كتابة مباشرة · ExeStealth = تشفير</b>. UPX أهمهم لأنه سيظهر في كشف الـ PEiD لاحقاً.',
  en:'Memory hooks: UPX = no extra memory · MPRESS = start times · MEW = LZMA for malware · FSG = direct write · ExeStealth = encryption. UPX matters most — it reappears in PEiD detection later.'},
]
},

/* ---------- Slide 10 ---------- */
{
id:'pack-10',
title:{ar:'ترسانة الحزم: الحماة المتقدمون والتهديدات المخصصة', en:'The Packer Arsenal: Advanced Protectors & Custom Threats'},
blocks:[
 {type:'table', head:{ar:['الأداة','الآلية','الملف التشخيصي'], en:['Tool','Mechanism','Diagnostic Profile']}, rows:[
   [{ar:'<span class="term">VMProtect</span>','en':'VMProtect'},{ar:'مُظاهر افتراضي مخصص (Custom Virtualizer)', en:'Custom Virtualizer'},{ar:'يشغل التنفيذيات والتعريفات والـ DLLs على <b>كود افتراضي مخصص</b> (custom virtualized code).', en:'Runs executables, drivers, and DLLs on custom virtualized code.'}],
   [{ar:'<span class="term">Themida</span>','en':'Themida'},{ar:'حامٍ متقدم (Advanced Protector)', en:'Advanced Protector'},{ar:'مصمم لحماية تطبيقات ويندوز؛ <b>يعقد الهندسة العكسية بشدة</b> (highly complicates reverse-engineering).', en:'Designed to protect Windows apps; highly complicates reverse-engineering.'}],
   [{ar:'<span class="term">Morphine</span>','en':'Morphine'},{ar:'محرك متعدد الأشكال (Polymorphic Engine)', en:'Polymorphic Engine'},{ar:'يشمل <b>محمّل PE خاصاً به</b> لينشئ مفككات تشفير فريدة تماماً (completely unique decryptors).', en:'Includes its own PE loader to create completely unique decryptors.'}],
   [{ar:'<span class="term">Obsidium</span>','en':'Obsidium'},{ar:'تشفير وتعتيم (Encryption & Obfuscation)', en:'Encryption & Obfuscation'},{ar:'يعمل عبر تطبيقات ويندوز <b>32-بت و64-بت</b>.', en:'Functions across 32-bit and 64-bit Windows applications.'}],
   [{ar:'<span class="term">Andromeda</span>','en':'Andromeda'},{ar:'حزم بوت نت مخصص (Custom Botnet Packer)', en:'Custom Botnet Packer'},{ar:'مرتبط <b>ببوت نت سيئ السمعة</b>؛ يقاوم الهندسة العكسية القياسية بقوة (heavily resists standard reverse-engineering).', en:'Tied to a notorious botnet; heavily resists standard reverse-engineering.'}],
   [{ar:'<span class="term">PESpin</span>','en':'PESpin'},{ar:'ضاغط MASM', en:'MASM Compressor'},{ar:'يحمي الملفات صراحة <b>ضد الترقيع (Patching) والتفكيك (Disassembling)</b>.', en:'Explicitly protects files against patching and disassembling.'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 أبرز المرشحين للاختبار: <b>VMProtect = Virtualizer (VM تنفذ بدل المعالج)</b> و<b>Morphine = Polymorphic + PE Loader خاص → Decryptors فريدة كل مرة</b> و<b>Andromeda = بوت نت</b> و<b>PESpin = ضد Patching/Disassembling</b>. لاحظ العنوان: HIGH THREAT (تهديد عالٍ).',
  en:'Top exam candidates: VMProtect = Virtualizer (VM runs instead of CPU); Morphine = Polymorphic + own PE loader → unique decryptors every time; Andromeda = botnet; PESpin = against patching/disassembling. Note the section title: HIGH THREAT.'},
]
},

/* ---------- Slide 11 ---------- */
{
id:'pack-11',
title:{ar:'دليل المحلل: الكشف والتعرف', en:'The Analyst\'s Playbook: Detection and Identification'},
blocks:[
 {type:'quote',
  ar:'قبل التفكيك، يجب على المحللين تحديد <b>توقيع الحازم المحدد</b> المطبق على ملف PE. ولأن الحزم الحديثة تخفي الكود الخبيث، فإن كشف أداة التعتيم نفسها هو <b>خطوة الفرز الأولية الأساسية</b> (the primary triage step).',
  en:'Before unpacking, analysts must identify the specific signature of the packer applied to the Portable Executable (PE). Because modern packers hide the malicious code, detecting the obfuscation tool itself is the primary triage step.'},
 {type:'cards', cards:[
   {t:{ar:'🔎 PEiD — المعرف المحمول', en:'PEiD (Portable Executable iDentifier)'}, d:{ar:'مطابقة قائمة على التوقيعات (Signature-based matching) ضد قاعدة بيانات حزم معروفة.', en:'Signature-based matching against a database of known packer signatures.'}},
   {t:{ar:'🧠 RDG Packer Detector', en:'RDG Packer Detector'}, d:{ar:'محرك <b>تحليل استدلالي (Heuristic Analysis Engine)</b> — يكشف حتى ما ليس في قاعدة البيانات.', en:'Heuristic analysis engine — detects even what is not in the database.'}},
   {t:{ar:'🛠️ أدوات تشخيص على مستوى النظام', en:'OS-level diagnostic tools'}, d:{ar:'أدوات تشخيصية على مستوى نظام التشغيل تكمل الصورة.', en:'OS-level diagnostic tools complete the picture.'}},
 ]},
 {type:'note', kind:'confusing',
  ar:'الفرق بين التوقيع والاستدلال: <b>Signature</b> = مطابقة بصمة معروفة (سريع لكن لا يلتقط الجديد). <b>Heuristic</b> = يبحث عن "سلوكيات" الحزم (مثل entropy عالية) فيلتقط غير المعروف. لهذا PEiD يخفق مع الحزم الجديدة بينما RDG قد ينجح.',
  en:'Signature vs heuristic: Signature = matching a known fingerprint (fast, misses new things). Heuristic = looks for packing "behaviors" (e.g., high entropy) and catches the unknown. That is why PEiD fails on new packers while RDG may succeed.'},
]
},

/* ---------- Slide 12 ---------- */
{
id:'pack-12',
title:{ar:'شجرة قرار التفكيك', en:'The Unpacking Decision Tree'},
blocks:[
 {type:'p', ar:'المحلل يواجه ملفاً ثنائياً معبأً — القرار يحدد المسار:', en:'The analyst faces a packed binary — the decision selects the path:'},
 {type:'flow', steps:[
   {t:{ar:'البداية: ملف ثنائي معبأ (Packed Binary)', en:'Start: Packed Binary'}, d:{ar:'السؤال الأول: هل التوقيع معروف؟', en:'First question: is the signature known?'}},
   {t:{ar:'✅ توقيع معروف → المسار السهل (التحليل الاستاتيكي)', en:'Known Signature → The Easy Path (Static Analysis)'}, d:{ar:'استخدم <b>أداة آلية</b> مثل <span class="term">upx -d</span> لفك التعبئة مباشرة → تحصل على <b>حمولة نظيفة (Clean Payload)</b>.', en:'Use an automated tool like upx -d to unpack directly → clean payload.'}},
   {t:{ar:'❌ تعبئة مخصصة/معتمة → المسار الصعب (التحليل الديناميكي)', en:'Custom/Obfuscated Packing → The Hard Path (Dynamic Analysis)'}, d:{ar:'شغّل في <b>Sandbox ديناميكي</b> وارصد التهرب (Evasion)، ثم نفذ <b>تفريغ الذاكرة Memory Dumping</b> عبر <span class="term">dump_memory()</span> لالتقاط الحمولة لحظة فكها في الذاكرة.', en:'Run in a dynamic sandbox watching for evasion, then perform memory dumping via dump_memory() to capture the payload at the moment it is unpacked in memory.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 القاعدة الذهبية: <b>معروف = أداة آلية (upx -d)</b>، <b>مخصص = Sandbox + Memory Dumping</b>. ولماذا الذاكرة؟ لأن الحمولة تظهر بشكلها الحقيقي في الذاكرة فقط لحظة التنفيذ، حتى لو كانت مشفرة على القرص.',
  en:'Golden rule: Known = automated tool (upx -d); Custom = Sandbox + Memory Dumping. Why memory? Because the payload only appears in true form in memory at execution time, even if encrypted on disk.'},
]
},

/* ---------- Slide 13 ---------- */
{
id:'pack-13',
title:{ar:'سباق تسلح التعتيم', en:'The Obfuscation Arms Race'},
blocks:[
 {type:'quote',
  ar:'تحليل البرمجيات الخبيثة الحديثة هو أساساً <b>معركة لهزيمة الـ Packer قبل أن تُقيَّم الحمولة أصلاً</b> (defeat the packer before the payload can even be assessed).',
  en:'Modern malware analysis is fundamentally a battle to defeat the packer before the payload can even be assessed.'},
 {type:'p', ar:'الرسم البياني يرسم التصاعد على المحورين: المحور X = تعقيد الـ Packer (من الضغط إلى الافتراضية)، والمحور Y = صعوبة التحليل (الهندسة العكسية اليدوية):', en:'The chart plots the escalation: X-axis = Packer Complexity (compression to virtualization), Y-axis = Analysis Difficulty (manual reverse engineering):'},
 {type:'flow', steps:[
   {t:{ar:'المستوى 1: UPX', en:'UPX'}, d:{ar:'ضغط بسيط — يُفك بأداة آلية. أسهل المستويات.', en:'Simple compression — unpacked automatically. The easiest level.'}},
   {t:{ar:'المستوى 2: ExeStealth', en:'ExeStealth'}, d:{ar:'تشفير مجرب — يتطلب جهداً أكبر قليلاً.', en:'Tried-and-true crypting — a bit more effort.'}},
   {t:{ar:'المستوى 3: VMProtect / Morphine', en:'VMProtect / Morphine'}, d:{ar:'افتراضية وتعدد أشكال — قمة الصعوبة، تتطلب هندسة عكسية يدوية (Manual Reverse Engineering).', en:'Virtualization and polymorphism — peak difficulty, requires manual reverse engineering.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 الرسالة الختامية: مع تحول التكتيكات من الضغط البسيط إلى المُظهرين متعددي الأشكال (polymorphic virtualizers)، يجب أن تتطور أدوات المحلل من <b>التوقيعات الاستاتيكية إلى الأدلة الجنائية الديناميكية للذاكرة (Dynamic Memory Forensics)</b>. هذه خاتمة الوحدة — توقع سؤال "كيف يتطور المحلل؟".',
  en:'Closing message: as tactics shift from simple compression to polymorphic virtualizers, the analyst\'s toolkit must evolve from static signatures to dynamic memory forensics. This is the module\'s conclusion — expect the question "how does the analyst evolve?".'},
]
},

],
expected: [
 {q:{ar:'ما هي المكونات الثلاثة لمعمارية التعبئة؟ وأيها لا يصل للضحية؟', en:'What are the three pillars of the packing architecture? Which never reaches the victim?'}, a:{ar:'1) Packer: أداة المؤلف للضغط/التشفير — تبقى مع المؤلف ولا تصل للضحية أبداً. 2) Stub (Wrapper): كود صغير ملحق بالتنفيذي يوجه جهاز الضحية كيف يفك التعبئة — لا يمكن تعبئته هو نفسه. 3) Packed Executable: الحمولة المضغوطة/المشفرة التي تنفذ النشاط الخبيث بعد الفك.', en:'1) Packer: the author\'s compress/encrypt tool — remains with the author, never delivered. 2) Stub (Wrapper): small attached code instructing the victim host how to unpack — cannot be packed itself. 3) Packed Executable: the compressed/encrypted payload that acts once unpacked.'}},
 {q:{ar:'ما الدوافع الثلاثة لتعبئة البرمجيات الخبيثة؟', en:'What are the three motivations for packing malware?'}, a:{ar:'1) Evade Signatures: تغيير الـ Hash (0xABC123→0xDEF456) فيتجاوز الكشف الاستاتيكي لـ EDR/AV. 2) Disrupt Sandboxes: فحوصات بيئة تمنع فك الضغط في بيئات التحليل. 3) Optimize Delivery: تصغير الحجم (10MB→500KB) لتسهيل الإيصال.', en:'1) Evade Signatures: hash change (0xABC123→0xDEF456) bypassing static detection. 2) Disrupt Sandboxes: environment checks block decompression in analysis environments. 3) Optimize Delivery: size reduction (10MB→500KB) eases delivery.'}},
 {q:{ar:'اشرح خطوات التنفيذ الأربع على جهاز الضحية.', en:'Explain the four execution steps on the victim host.'}, a:{ar:'1) Host Execution: الضحية يشغل الملف المعبأ دون قصد. 2) Stub Activation: الـ Stub ينفذ فحوصات مكافحة التحليل والتحقيقات البيئية. 3) Decompression: تحديد وفك ضغط/تشفير الأقسام المخفية. 4) Payload Execution: نقل التحكم إلى نقطة الدخول الأصلية (OEP) وتنفيذ التعليمات الخبيثة.', en:'1) Host Execution: victim unwittingly runs the packed file. 2) Stub Activation: anti-analysis checks and environmental verifications. 3) Decompression: hidden sections located and decrypted. 4) Payload Execution: control transfers to the Original Entry Point; malicious code executes.'}},
 {q:{ar:'ما الفرق بين نموذجي In-Place وWrite-to-Disk؟', en:'What is the difference between In-Place and Write-to-Disk models?'}, a:{ar:'In-Place (In-Memory): فك ضغط في المكان نفسه، الكود يتمدد في نفس موقع التحميل بالذاكرة، والتحكم ينتقل كلياً في الذاكرة. Write-to-Disk: الـ Stub يكتب التطبيق المفكوك إلى نظام الملفات ثم ينتقل التحكم إليه عبر استدعاءات API عادية.', en:'In-Place: in-place decompression into the exact same loaded memory location; control transfers entirely in memory. Write-to-Disk: the stub writes the unpacked application to the file system, then transfers control via normal API calls.'}},
 {q:{ar:'صنّف Extensions الثلاثة مع خوارزمياتها.', en:'Classify the three extension types with their algorithms.'}, a:{ar:'Compressors (تقليل الحجم): aPLib, LZMA, NRV, JCALG1. Protectors (إجراءات مضادة): Anti-debugging, Anti-VM, Checksums (CRC32, MD5). Cryptors (إخفاء المحتوى): XOR, RC4, AES, Blowfish.', en:'Compressors (size): aPLib, LZMA, NRV, JCALG1. Protectors (countermeasures): Anti-debugging, Anti-VM, Checksums (CRC32, MD5). Cryptors (hiding): XOR, RC4, AES, Blowfish.'}},
 {q:{ar:'ما الفرق بين Virtualizers وMutaters؟', en:'What is the difference between Virtualizers and Mutaters?'}, a:{ar:'كلاهما Transformations (يعيدان كتابة الكود) — أعلى درجات الصعوبة. Virtualizers: تحويل الثنائي إلى كود افتراضي تنفذه VM مدمجة — معالج الجهاز لا ينفذ التعليمات بل VM الخاص بالـ Packer. Mutaters: تغيير البنية مع نفس الوظيفة تماماً عبر Reflowing وOligomorphism — الكود لا يبدو بنفس الشكل مرتين.', en:'Both are Transformations (rewrite code) — highest difficulty. Virtualizers: binary becomes virtual code run by an embedded VM — the host CPU doesn\'t run the instructions, the packer\'s VM does. Mutaters: structure changes, exact same function, via reflowing and oligomorphism — never looks the same twice.'}},
 {q:{ar:'اذكر 3 أدوات قياسية و3 متقدمة مع آليتها.', en:'Name 3 standard and 3 advanced packers with their mechanisms.'}, a:{ar:'قياسية: UPX (ضاغط مفتوح المصدر — لا ذاكرة إضافية)، MPRESS (تقليل زمن البدء)، ExeStealth (مشفر مضاد للاختراق)، MEW (LZMA)، FSG (كتابة مباشرة). متقدمة: VMProtect (Virtualizer مخصص)، Themida (حامٍ متقدم)، Morphine (محرك Polymorphic + PE Loader خاص)، Andromeda (بوت نت)، PESpin (ضد Patching/Disassembling).', en:'Standard: UPX (open-source, no extra memory), MPRESS (start times), ExeStealth (anti-hacking cryptor), MEW (LZMA), FSG (direct write). Advanced: VMProtect (custom virtualizer), Themida (advanced protector), Morphine (polymorphic + own PE loader), Andromeda (botnet), PESpin (anti-patching/disassembling).'}},
 {q:{ar:'كيف تكتشف الحازم المستخدم؟ وما الفرق بين PEiD وRDG؟', en:'How do you detect the packer used? PEiD vs RDG?'}, a:{ar:'تحديد توقيع الحازم هو خطوة الفرز الأولية. PEiD: مطابقة توقيعات مع قاعدة بيانات معروفة. RDG Packer Detector: محرك استدلالي (Heuristic) يكشف حتى غير المعروف. بالإضافة لأدوات تشخيص على مستوى النظام.', en:'Identifying the packer signature is the primary triage step. PEiD: signature-based matching against a known database. RDG Packer Detector: heuristic engine that even catches the unknown. Plus OS-level diagnostics.'}},
 {q:{ar:'ارسم شجرة قرار التفكيك بمسارَيها.', en:'Draw the unpacking decision tree with both paths.'}, a:{ar:'ملف معبأ → هل التوقيع معروف؟ نعم → أداة آلية (upx -d) → حمولة نظيفة (المسار السهل/استاتيكي). لا (تعبئة مخصصة) → Sandbox ديناميكي مع رصد التهرب → Memory Dumping عبر dump_memory() → استخراج الحمولة (المسار الصعب/ديناميكي).', en:'Packed binary → known signature? Yes → automated tool (upx -d) → clean payload (easy/static path). No (custom packing) → dynamic sandbox + evasion watch → memory dumping via dump_memory() → extract payload (hard/dynamic path).'}},
 {q:{ar:'ما خلاصة سباق تسلح التعتيم؟', en:'What is the conclusion of the obfuscation arms race?'}, a:{ar:'التحليل الحديث = معركة لهزيمة الـ Packer قبل تقييم الحمولة. التصاعد: UPX (ضغط بسيط) → ExeStealth (تشفير) → VMProtect/Morphine (افتراضية وتعدد أشكال — قمة الصعوبة). لذلك يتطور المحلل من التوقيعات الاستاتيكية إلى الأدلة الجنائية الديناميكية للذاكرة.', en:'Modern analysis = a battle to defeat the packer before assessing the payload. Escalation: UPX (compression) → ExeStealth (crypting) → VMProtect/Morphine (virtualization/polymorphism — peak difficulty). So the analyst evolves from static signatures to dynamic memory forensics.'}},
],
});
