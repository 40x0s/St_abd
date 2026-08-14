/* ============================================================
   MODULE 4 — Static Malware Triage
   The Forensic Playbook (15 slides)
   ============================================================ */
window.MODULES = window.MODULES || [];

window.MODULES.push({
id: 'triage',
icon: '🧪',
color: 'green',
title: {ar:'دليل الطب الشرعي — سير عمل تشخيصي للتحليل الاستاتيكي للبرمجيات الخبيثة', en:'The Forensic Playbook — A Diagnostic Workflow for Static Malware Analysis'},
tagline: {ar:'من البصمة الرقمية إلى الفرضية النهائية: التجزئة، AV Scan، السلاسل النصية، كشف التعبئة، تشريح PE، والاستنتاج عبر مقارنة ملفين.',
         en:'From digital fingerprint to final hypothesis: hashing, AV scans, strings, packing detection, PE dissection, and deduction by comparing two files.'},
instructor: {ar:'م. عبدالكريم الباشيري', en:'Eng. Abdulkareem AlBashiri'},

lessons: [

/* ---------- Slide 1 ---------- */
{
id:'tri-1',
title:{ar:'الافتتاحية: بروتوكول الفرز الاستاتيكي', en:'The Forensic Playbook — Title'},
blocks:[
 {type:'p',
  ar:'هذه المحاضرة تقدم <b>سير عمل تشخيصي (Diagnostic Workflow)</b> للتحليل <b>الاستاتيكي (Static Analysis)</b> للبرمجيات الخبيثة — أي تحليل الملف <b>دون تشغيله</b>، في بيئة آمنة (STATUS: SECURE ENVIRONMENT).',
  en:'This lecture presents a diagnostic workflow for the STATIC analysis of malicious software — analyzing the file WITHOUT running it, in a secure environment (STATUS: SECURE ENVIRONMENT).'},
 {type:'note', kind:'confusing',
  ar:'استاتيكي = Static = بدون تشغيل الملف (قراءة بنيته ومحتواه فقط). ديناميكي = Dynamic = مع التشغيل والمراقبة. هذه المحاضرة كلها استاتيكية.',
  en:'Static = without running the file (reading its structure and content only). Dynamic = running and observing. This whole lecture is static.'},
]
},

/* ---------- Slide 2 ---------- */
{
id:'tri-2',
title:{ar:'تشريح التحقيق: المراحل الخمس', en:'The Anatomy of an Investigation — 5 Phases'},
blocks:[
 {type:'flow', steps:[
   {t:{ar:'المرحلة 1: الفرز العام (Broad Triage)', en:'Phase 1: Broad Triage'}, d:{ar:'استخراج المعرفات الخارجية (external identifiers): <b>التجزئات Hashes وفحوصات مضادات الفيروسات AV Scans</b>.', en:'Extracting external identifiers: Hashes & AV Scans.'}},
   {t:{ar:'المرحلة 2: أدلة السطح (Surface Clues)', en:'Phase 2: Surface Clues'}, d:{ar:'كشط النصوص المقروءة (Scraping readable text): سلاسل <b>ASCII & Unicode Strings</b>.', en:'Scraping readable text: ASCII & Unicode Strings.'}},
   {t:{ar:'المرحلة 3: الحاجز (The Roadblock)', en:'Phase 3: The Roadblock'}, d:{ar:'تحديد تقنيات التهرب (Identifying evasion techniques): <b>التعبئة والتعتيم Packing & Obfuscation</b>.', en:'Identifying evasion techniques: Packing & Obfuscation.'}},
   {t:{ar:'المرحلة 4: التشريح العميق (Deep Dissection)', en:'Phase 4: Deep Dissection'}, d:{ar:'رسم خريطة الأعضاء الداخلية (Mapping the internal organs): <b>ترويسات PE والربط PE Headers & Linking</b>.', en:'Mapping the internal organs: PE Headers & Linking.'}},
   {t:{ar:'المرحلة 5: التوليف (Synthesis)', en:'Phase 5: Synthesis'}, d:{ar:'استخلاص الاستنتاجات الاستنتاجية (Drawing deductive conclusions): <b>الفرضية النهائية The Final Hypothesis</b>.', en:'Drawing deductive conclusions: The Final Hypothesis.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 هذه المراحل الخمس هي هيكل الاختبار كله — احفظها بالترتيب: <b>Triage ← Strings ← Packing ← PE & Linking ← Hypothesis</b>. والشريحة الأخيرة من الوحدة (بروتوكول الفلوتشارت) هي نفسها بصيغة رسم.',
  en:'These 5 phases are the exam skeleton — memorize the order: Triage → Strings → Packing → PE & Linking → Hypothesis. The module\'s last slide (flowchart protocol) is the same in diagram form.'},
]
},

/* ---------- Slide 3 ---------- */
{
id:'tri-3',
title:{ar:'استخراج البصمة الرقمية', en:'Extracting the Digital Fingerprint'},
blocks:[
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'🔐 التجزئة Hashing', en:'Hashing'}, items:[
     {ar:'تجزئة تشفيرية (<span class="term">MD5</span> أو <span class="term">SHA-1</span>) تعمل <b>كبطاقة تعريف غير قابلة للتغيير (Immutable Label)</b>.', en:'A cryptographic hash (MD5 or SHA-1) acts as an immutable label.'},
     {ar:'تسمح للمحللين بمشاركة النتائج والبحث في مستودعات الإنترنت <b>دون تداول البرمجية الخبيثة الحية</b> (without handling the live malware).', en:'Allows analysts to share findings and search online repositories without handling the live malware.'},
     {ar:'أداة: <span class="term">md5deep</span> — مثال: <span class="term">C:\\&gt;md5deep c:\\WINDOWS\\system32\\sol.exe</span> → <span class="term">373e7a863a1a345c60edb9e28ec32311</span>', en:'Tool: md5deep — e.g., md5deep c:\\WINDOWS\\system32\\sol.exe → 373e7a863a1a345c60edb9e28ec32311'},
   ]},
   {cls:'vs-gold', title:{ar:'🦠 فحص مضادات الفيروسات AV Scanning', en:'AV Scanning'}, items:[
     {ar:'أدوات مكافحة الفيروسات تعتمد على <b>توقيعات واستدلالات قابلة للتعرف</b> (identifiable signatures and heuristics).', en:'Antivirus tools rely on identifiable signatures and heuristics.'},
     {ar:'لأن البرمجيات النادرة أو المعدلة حديثاً تتجاوز بسهولة <b>محركاً واحداً</b>، فإن رفع الملفات إلى <span class="term">VirusTotal</span> يستعلم <b>قواعد بيانات متعددة في آن واحد</b> لتأسيس مدى الخبث الأساسي (establish baseline maliciousness).', en:'Because rare or newly modified malware easily bypasses single engines, uploading to VirusTotal queries multiple databases simultaneously to establish baseline maliciousness.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 سؤال متكرر: "لماذا VirusTotal وليس محركاً واحداً؟" الجواب: الملفات الجديدة/النادرة تتجاوز المحرك الواحد، وVirusTotal يستعلم عدة محركات معاً. وسؤال ثانٍ: "لماذا نشارك الـ Hash لا الملف؟" — لنشر النتائج بأمان دون تداول البرمجية الحية.',
  en:'Recurring questions: "why VirusTotal over one engine?" — new/rare files bypass single engines; VirusTotal queries many simultaneously. "Why share the hash, not the file?" — to share findings safely without handling live malware.'},
]
},

/* ---------- Slide 4 ---------- */
{
id:'tri-4',
title:{ar:'كشط السطح بحثاً عن سلاسل نصية قابلة للتنفيذ', en:'Scraping the Surface for Actionable Strings'},
blocks:[
 {type:'p', ar:'البرنامج يحتوي على نصوص مقروءة إذا كان يطبع رسالة، يتصل بـ URL، أو يصل لملف. تحليلها يعطي <b>مؤشرات سلوكية فورية</b>. أدوات البحث عن السلاسل تفحص الملف كاملاً بحثاً عن تتابعات تنتهي بـ <b>فاصل فارغ NULL Terminator (00)</b>:', en:'A program contains readable strings if it prints a message, connects to a URL, or accesses a file. Analyzing them provides immediate behavioral hints. String search tools scan the entire file for sequences ending in a NULL terminator (00):'},
 {type:'cols', cols:[
   {cls:'vs-blue', title:{ar:'بنية ASCII (بايت واحد لكل حرف)', en:'ASCII Structure (1 byte/character)'}, items:[
     {ar:'مثال كلمة "BAD": <span class="term">[42] [41] [44] [00]</span> — 3 بايتات ثم الفاصل الفارغ.', en:'Example "BAD": [42] [41] [44] [00] — three bytes then the NULL terminator.'},
   ]},
   {cls:'vs-gold', title:{ar:'بنية Unicode (بايتان لكل حرف)', en:'Unicode Structure (2 bytes/character)'}, items:[
     {ar:'مثال كلمة "BAD": <span class="term">[42] [00] [41] [00] [44] [00] [00] [00]</span> — كل حرف يتبعه صفر.', en:'Example "BAD": [42] [00] [41] [00] [44] [00] [00] [00] — each character followed by a zero.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 احفظ الفرق: <b>ASCII = 1 بايت/حرف، Unicode = 2 بايت/حرف</b> — والسلسلة تنتهي بـ NULL (00). لهذا أدوات strings تبحث عن أنماط تنتهي بصفر.',
  en:'Memorize: ASCII = 1 byte/char, Unicode = 2 bytes/char — strings end with a NULL (00). That is why string tools hunt for zero-terminated sequences.'},
]
},

/* ---------- Slide 5 ---------- */
{
id:'tri-5',
title:{ar:'فصل الإشارة عن الضوضاء', en:'Separating Signal from Noise'},
blocks:[
 {type:'p', ar:'ليست كل السلاسل مفيدة — صنّفها:', en:'Not all strings are useful — classify them:'},
 {type:'table', head:{ar:['النوع','المثال من الشريحة','الحكم'], en:['Type','Slide example','Verdict']}, rows:[
   [{ar:'سلاسل غير صالحة (Invalid)', en:'Invalid Strings'},{ar:'<span class="term">VP3VW3t$@D$4</span>', en:'VP3VW3t$@D$4'},{ar:'تتابعات من 3 أحرف ناتجة عن <b>تعليمات المعالج أو عناوين الذاكرة</b> — <b>تجاهلها Ignore</b>.', en:'Three-letter sequences from CPU instructions or memory addresses. Ignore.'}],
   [{ar:'عناوين IP', en:'IP Addresses'},{ar:'<span class="term">99.124.22.1</span>', en:'99.124.22.1'},{ar:'على الأرجح <b>نقاط Command-and-Control أو نقاط تسريب البيانات (Exfiltration)</b>.', en:'Likely command-and-control or exfiltration endpoints.'}],
   [{ar:'دوال ومكتبات API', en:'API Functions & Libraries'},{ar:'<span class="term">GetLayout</span> و <span class="term">GDI32.DLL</span>', en:'GetLayout and GDI32.DLL'},{ar:'تكشف <b>اعتماداً على مكتبة الرسوميات</b> في ويندوز.', en:'Reveal a reliance on the Windows graphics library.'}],
   [{ar:'رسائل الخطأ (Error Messages)', en:'Error Messages'},{ar:'<span class="term">Mail system DLL is invalid.! Send Mail failed to send message.</span>', en:'Mail system DLL is invalid.! Send Mail failed to send message.'},{ar:'<b>أثمن نوع!</b> تكشف <b>نية البرمجية (إرسال بريد)</b> واعتماديتها (مكتبة نظام بريد).', en:'The MOST valuable type. Reveals the malware\'s intent (sending email) AND a dependency (a mail system DLL).'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 السؤال الذهبي: "أي نوع من السلاسل هو الأثمن؟" → <b>Error Messages</b> لأنها تكشف النية + الاعتمادية معاً. وأي نوع تتجاهل؟ → السلاسل العشوائية من 3 أحرف (نتاج تعليمات CPU/عناوين).',
  en:'Golden question: "which string type is most valuable?" → Error Messages (intent + dependency). Which to ignore? → random 3-letter sequences (CPU instructions/addresses).'},
]
},

/* ---------- Slide 6 ---------- */
{
id:'tri-6',
title:{ar:'حاجز المحلل: البرمجيات المعبأة', en:'The Analyst\'s Roadblock: Packed Malware'},
blocks:[
 {type:'quote',
  ar:'المفهوم الأساسي: مؤلفو البرمجيات الخبيثة يضغطون أو يخفون تنفيذياتهم <b>لتعمية أدوات التحليل الاستاتيكي</b>. البرامج الشرعية تملك آلاف السلاسل؛ البرنامج المعبأ يعرض <b>تقريباً صفراً</b>.',
  en:'Core Concept: Malware authors compress or hide their executables to blind static analysis tools. Legitimate programs have thousands of strings; a packed program will show almost zero.'},
 {type:'note', kind:'warn',
  ar:'⚠️ <b>تنبيه المحلل (Analyst Alert)</b>: الملفات المعبأة تكشف عادة <b>استيرادين فقط: LoadLibrary و GetProcAddress</b>. رؤية هذين فقط = <b>علامة حمراء ضخمة (Massive Red Flag)</b>.',
  en:'Analyst Alert: packed files typically reveal only two imports — LoadLibrary and GetProcAddress. Seeing only these is a massive red flag.'},
 {type:'p', ar:'<b>الآلية (The Mechanism)</b>: عند تشغيل الملف المعبأ، يعمل <b>برنامج غلاف صغير (Wrapper Program) أولاً</b> — وظيفته الوحيدة: فك الحمولة الحقيقية. لذلك ترى فقط دوال "الغلاف" لا دوال البرنامج الحقيقي.', en:'The Mechanism: when a packed file executes, a small wrapper program runs first — its only job is to unpack the real payload. So you only see the wrapper\'s functions, not the real program\'s.'},
 {type:'note', kind:'confusing',
  ar:'لماذا LoadLibrary + GetProcAddress تحديداً؟ لأنهما "الثنائي الديناميكي" لحل أسماء الدوال وقت التشغيل: البرنامج لا يذكر أسماء الدوال في جدول الاستيراد، بل يطلبها بالاسم أثناء التنفيذ — فيبقى جدول الاستيراد فارغاً تقريباً من الأدلة.',
  en:'Why exactly LoadLibrary + GetProcAddress? They are the "dynamic duo" for resolving function names at runtime: the program doesn\'t list function names in the import table — it asks for them by name during execution, keeping the import table nearly evidence-free.'},
]
},

/* ---------- Slide 7 ---------- */
{
id:'tri-7',
title:{ar:'تحديد الغلاف باستخدام PEiD', en:'Identifying the Wrapper Using PEiD'},
blocks:[
 {type:'p', ar:'مثال حقيقي من الشريحة — فحص ملف <span class="term">orig_af2.ex_</span> بواسطة PEiD الذي يمسح الملف مقابل قاعدة بيانات توقيعات حزم معروفة:', en:'A real slide example — scanning orig_af2.ex_ with PEiD, which checks the file against a database of known packer signatures:'},
 {type:'table', head:{ar:['القراءة التشخيصية (Diagnostic Readout)','القيمة'], en:['Diagnostic Readout','Value']}, rows:[
   [{ar:'Entrypoint (نقطة الدخول)', en:'Entrypoint'},{ar:'<span class="term">000DEA0</span>', en:'000DEA0'}],
   [{ar:'EP Section (قسم نقطة الدخول)', en:'EP Section'},{ar:'<span class="term">UPX1</span>', en:'UPX1'}],
   [{ar:'First Bytes (أول بايتات)', en:'First Bytes'},{ar:'<span class="term">60, BE, 15, A0</span>', en:'60, BE, 15, A0'}],
   [{ar:'File Offset', en:'File Offset'},{ar:'<span class="term">000050A0</span>', en:'000050A0'}],
   [{ar:'Linker Info', en:'Linker Info'},{ar:'<span class="term">6.0</span>', en:'6.0'}],
   [{ar:'Subsystem', en:'Subsystem'},{ar:'<span class="term">Win32 console</span>', en:'Win32 console'}],
   [{ar:'النتيجة (النص الكامل)', en:'Result (full text)'},{ar:'<b>Target identified as UPX packing algorithm</b> — <span class="term">UPX 0.89.6 - 1.02 / 1.05 - 2.90 -&gt; Markus &amp; Laszlo</span>', en:'Target identified as UPX packing algorithm — UPX 0.89.6 - 1.02 / 1.05 - 2.90 -> Markus & Laszlo'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 علامات UPX التي قد تُسأل عنها: قسم نقطة الدخول اسمه <b>UPX1</b> وأول بايتات <b>60 BE</b> (PUSHAD + MOV ESI — توقيع UPX الشهير).',
  en:'Exam UPX markers: entry-point section named UPX1 and first bytes 60 BE (PUSHAD + MOV ESI — the famous UPX signature).'},
 {type:'note', kind:'warn',
  ar:'⚠️ <b>تحذير من الشريحة</b>: أدوات متوقفة مثل PEiD قد تحتوي ثغرات — شغّلها فقط في بيئات آمنة (Secure Environments).',
  en:'Slide warning: discontinued tools like PEiD may contain vulnerabilities — run only in secure environments.'},
]
},

/* ---------- Slide 8 ---------- */
{
id:'tri-8',
title:{ar:'تشريح الملف التنفيذي PE', en:'Dissecting the Portable Executable (PE)'},
blocks:[
 {type:'p', ar:'خريطة تشريح PE لملف <span class="term">svchost.ex_</span> — من الأعلى للأسفل:', en:'The PE anatomy map for svchost.ex_ — top to bottom:'},
 {type:'table', head:{ar:['المكوّن','ماذا يحتوي'], en:['Component','What it contains']}, rows:[
   [{ar:'<span class="term">IMAGE_DOS_HEADER</span>', en:'IMAGE_DOS_HEADER'},{ar:'ترويسة DOS التراثية.', en:'The legacy DOS header.'}],
   [{ar:'<span class="term">MS-DOS Stub Program</span>', en:'MS-DOS Stub Program'},{ar:'برنامج DOS صغير (يطبع عادة "This program cannot be run in DOS mode").', en:'A tiny DOS program (usually printing "cannot be run in DOS mode").'}],
   [{ar:'<span class="term">IMAGE_NT_HEADERS</span> (Signature + IMAGE_FILE_HEADER)', en:'IMAGE_NT_HEADERS (Signature + IMAGE_FILE_HEADER)'},{ar:'<b>البيانات الوصفية (Metadata)</b>: وقت الترجمة <b>Time Date Stamp</b>، والنظام الفرعي <b>Subsystem (Console مقابل GUI)</b>.', en:'Metadata: compile time (Time Date Stamp) and the Subsystem (Console vs GUI).'}],
   [{ar:'<span class="term">IMAGE_OPTIONAL_HEADER</span>', en:'IMAGE_OPTIONAL_HEADER'},{ar:'ترويسة اختيارية تكمّل معلومات التحميل.', en:'Optional header completing load information.'}],
   [{ar:'<span class="term">IMAGE_SECTION_HEADER .text</span>', en:'IMAGE_SECTION_HEADER .text'},{ar:'<b>تعليمات المعالج — القسم الوحيد الذي ينفذ كوداً</b> (The only section that executes code).', en:'The CPU instructions. The only section that executes code.'}],
   [{ar:'<span class="term">.rdata</span>', en:'.rdata'},{ar:'<b>بيانات للقراءة فقط</b>: تخزن معلومات الاستيراد <b>(.idata)</b> والتصدير <b>(.edata)</b> المتاحة لكل البرنامج.', en:'Read-only data. Stores import (.idata) and export (.edata) information globally accessible to the program.'}],
   [{ar:'<span class="term">.data</span>', en:'.data'},{ar:'تخزن <b>البيانات العامة للبرنامج</b> (global data).', en:'Stores the program\'s global data.'}],
   [{ar:'<span class="term">.rsrc</span>', en:'.rsrc'},{ar:'تخزن <b>الأيقونات والقوائم والسلاسل المدمجة</b> (icons, menus, embedded strings).', en:'Stores icons, menus, and embedded strings.'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 الأسئلة الذهبية: "أي قسم ينفذ الكود؟" → <b>.text</b> (الوحيد). "أين الاستيراد/التصدير؟" → <b>.rdata (.idata/.edata)</b>. "أين Time Date Stamp وSubsystem؟" → <b>IMAGE_FILE_HEADER</b>.',
  en:'Golden questions: "which section executes code?" → .text (the only one). "Where are imports/exports?" → .rdata (.idata/.edata). "Where are Time Date Stamp and Subsystem?" → IMAGE_FILE_HEADER.'},
]
},

/* ---------- Slide 9 ---------- */
{
id:'tri-9',
title:{ar:'مصفوفة وضوح الربط', en:'The Linking Visibility Matrix'},
blocks:[
 {type:'table', head:{ar:['الوجه','الربط الاستاتيكي Static','الربط وقت التشغيل Runtime','الربط الديناميكي Dynamic'], en:['Aspect','Static Linking','Runtime Linking','Dynamic Linking']}, rows:[
   [{ar:'التوقيت', en:'When'},{ar:'<b>وقت الترجمة</b> (Compile time) — الكود يُنسخ داخل الـ EXE.', en:'Compile time — code copied into the EXE.'},{ar:'<b>فقط عند الحاجة للدالة</b> (Only when function is needed).', en:'Only when the function is needed.'},{ar:'<b>وقت تحميل البرنامج</b> (Program load time).', en:'Program load time.'}],
   [{ar:'حجم الملف', en:'File size'},{ar:'<b>زيادة هائلة في الحجم</b> (Massive file size increase).', en:'Massive file size increase.'},{ar:'—', en:'—'},{ar:'—', en:'—'}],
   [{ar:'الانتشار في البرمجيات الخبيثة', en:'Popularity in malware'},{ar:'<b>منخفض</b> — يمتزج مع كود المؤلف (blends in with the author\'s code).', en:'Low — blends in with the author\'s code.'},{ar:'<b>مرتفع جداً</b> (Very High popularity in Malware).', en:'Very High popularity in Malware.'},{ar:'<b>مرتفع</b> — المعيار للملفات المعبأة (Standard for packed files).', en:'High — standard for packed files.'}],
   [{ar:'الوضوح للمحلل', en:'Visibility'},{ar:'—', en:'—'},{ar:'<b>منخفض جداً</b> — يستخدم <span class="term">LoadLibrary</span>/<span class="term">GetProcAddress</span> لإخفاء الدوال الفعلية.', en:'Very Low — uses LoadLibrary/GetProcAddress to hide actual functions.'},{ar:'<b>مرتفع</b> — بيان كامل مدرج في ترويسة PE (Full manifest listed in the PE Header).', en:'High — full manifest listed in the PE header.'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 الخلاصة التي تُسأل: <b>Runtime Linking هو الأكثر شيوعاً في البرمجيات الخبيثة والأخفى (Very High popularity + Very Low visibility)</b> لأنه يحمل الدوال بالاسم وقت الحاجة فقط. والـ Static يضخم الملف فيفضح نفسه.',
  en:'Exam takeaway: Runtime Linking is most popular in malware and least visible (Very High + Very Low) because it loads functions by name only when needed. Static bloats the file and gives itself away.'},
]
},

/* ---------- Slide 10 ---------- */
{
id:'tri-10',
title:{ar:'تتبع الاستيراد والتصدير الديناميكي', en:'Tracing Dynamic Imports and Exports'},
blocks:[
 {type:'quote',
  ar:'الاستيرادات (Imports) هي دوال <b>تستعيرها البرمجية من نظام التشغيل</b>. التصديرات (Exports) هي دوال <b>تقدمها البرمجية لبرامج أخرى</b>. أداة Dependency Walker ترسم هذه الاتصالات.',
  en:'Imports are functions the malware borrows from the OS. Exports are functions the malware provides to other programs. Dependency Walker maps these connections.'},
 {type:'h', ar:'من مثال Dependency Walker في الشريحة', en:'From the slide\'s Dependency Walker example'},
 {type:'ul', items:[
   {ar:'قائمة استيراد SERVICES.EX: <span class="term">KERNEL32.DLL</span> (دوال مثل CloseHandle 27, CreateProcessA 6B, ExitProcess 7D, GlobalAlloc, GlobalFree) و<span class="term">WS2_32.DLL</span>.', en:'SERVICES.EX import list: KERNEL32.DLL (CloseHandle, CreateProcessA, ExitProcess, GlobalAlloc, GlobalFree) and WS2_32.DLL.'},
   {ar:'جدول تصدير ADVAPI32.DLL بدوال مرقمة Ordinal + Hint + Function + Entry Point (مثل ActivateActCtx, AddAtomA, AddAtomW, AddConsoleAliasA).', en:'ADVAPI32.DLL export table with Ordinal + Hint + Function + Entry Point (e.g., ActivateActCtx, AddAtomA, AddAtomW).'},
   {ar:'جدول الوحدات السفلية: ADVAPI32.DLL, KERNEL32.DLL, MSVCRT.DLL, NTDLL.DLL مع File/Link Timestamps, File Size, Checksum, CPU, Subsystem.', en:'Lower module table: ADVAPI32.DLL, KERNEL32.DLL, MSVCRT.DLL, NTDLL.DLL with timestamps, size, checksum, CPU, subsystem.'},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 <b>المؤشر المفتاحي (Key Indicator)</b>: رؤية KERNEL32.DLL تستورد <span class="term">CreateProcessA</span> توحي بقوة أن البرمجية <b>ستطلق برامج إضافية مخفية</b> (launch additional hidden programs).',
  en:'Key Indicator: seeing KERNEL32.DLL importing CreateProcessA strongly suggests the malware will launch additional hidden programs.'},
 {type:'note', kind:'confusing',
  ar:'<b>مراوغة الـ Ordinal</b>: مؤلفو البرمجيات الخبيثة أحياناً يستوردون الدوال <b>بالرقم الترتيبي (Ordinal)</b> بدل الاسم. هذا <b>يجرد اسم الدالة المقروء</b> من التنفيذي، فيضطر المحلل <b>مطابقة الرقم الترتيبي مع الـ DLL الأصلي</b>.',
  en:'The Ordinal Evasion: malware authors sometimes import functions by numerical "Ordinal" rather than by name. This strips the readable function name from the executable, requiring the analyst to cross-reference the ordinal back to the original DLL.'},
]
},

/* ---------- Slide 11 ---------- */
{
id:'tri-11',
title:{ar:'مصفوفة التشخيص السلوكي: المكتبات الشائعة', en:'Behavioral Diagnostic Matrix: Common Libraries'},
blocks:[
 {type:'table', head:{ar:['المكتبة','ماذا تعني رؤيتها'], en:['Library','What seeing it means']}, rows:[
   [{ar:'<span class="term">Kernel32.dll</span>', en:'Kernel32.dll'},{ar:'<b>وظائف نظام التشغيل الأساسية</b>: الذاكرة، الملفات، والوصول للعتاد (Memory, files, and hardware access).', en:'Core OS functionality. Memory, files, and hardware access.'}],
   [{ar:'<span class="term">Advapi32.dll</span>', en:'Advapi32.dll'},{ar:'<b>مكونات أساسية متقدمة</b>: تتفاعل مع مدير الخدمات (Service Manager) والريجستري (Registry).', en:'Advanced core components. Interacts with the Service Manager and Registry.'}],
   [{ar:'<span class="term">User32.dll</span> / <span class="term">Gdi32.dll</span>', en:'User32.dll / Gdi32.dll'},{ar:'<b>واجهة المستخدم</b>: أزرار، ضغطات مفاتيح، ومعالجة الرسوميات (Buttons, keystrokes, and graphics manipulation).', en:'User Interface. Buttons, keystrokes, and graphics manipulation.'}],
   [{ar:'<span class="term">WSock32.dll</span> / <span class="term">Wininet.dll</span>', en:'WSock32.dll / Wininet.dll'},{ar:'<b>الشبكات</b>: بروتوكولات ويب عالية المستوى (<b>HTTP, FTP</b>) واتصالات شبكة مباشرة.', en:'Networking. High-level web protocols (HTTP, FTP) and direct network connections.'}],
   [{ar:'<span class="term">Ntdll.dll</span>', en:'Ntdll.dll'},{ar:'<b>واجهة نواة ويندوز</b>: إذا استُوردت <b>مباشرة</b>، فالمؤلف يحاول مهاماً عادة ما تكون مخفية عن البرامج القياسية (مثل التلاعب بالعمليات).', en:'Windows kernel interface. If imported directly, the author is attempting tasks normally hidden from standard programs (e.g., manipulating processes).'}],
 ]},
 {type:'note', kind:'important',
  ar:'🔥 <b>ملاحظة التسمية (Nomenclature Note)</b>: لاحقة <span class="term">Ex</span> تعني دالة مايكروسوفت محدَّثة. ولاحقة <span class="term">A</span> (ASCII) أو <span class="term">W</span> (Wide/Unicode) تعني صيغة معاملات السلاسل النصية. مثال: CreateProcess<b>A</b> مقابل CreateProcess<b>W</b>.',
  en:'Nomenclature Note: an "Ex" suffix denotes an updated Microsoft function. An "A" (ASCII) or "W" (Wide/Unicode) suffix denotes string parameter formats — e.g., CreateProcessA vs CreateProcessW.'},
]
},

/* ---------- Slide 12 ---------- */
{
id:'tri-12',
title:{ar:'اصطياد شذوذات البصمة', en:'Hunting Footprint Anomalies'},
blocks:[
 {type:'quote',
  ar:'المفهوم: ترويسات PE تحدد كم مساحة يحتاجها القسم <b>على القرص (Size of Raw Data)</b> مقابل كم ذاكرة يتطلبها <b>عند التشغيل (Virtual Size)</b>. يجب أن تكون القيمتان <b>متطابقتين تقريباً</b>.',
  en:'The Concept: PE headers define how much space a section requires on disk (Size of Raw Data) versus how much memory it requires when running (Virtual Size). These values should be nearly identical.'},
 {type:'note', kind:'warn',
  ar:'🔫 <b>الدليل القاطع (The Smoking Gun)</b>: إذا تجاوزت Virtual Size بكثير Size of Raw Data (<b>خاصة إذا كانت البيانات الخام = 0</b>)، فالكود <b>معبأ</b>. النظام يخصص مساحة ذاكرة <b>فارغة</b> ليحشو فيها برنامج الغلاف (Wrapper) الحمولة الخبيثة المخفية عند الفك.',
  en:'The Smoking Gun: if Virtual Size vastly exceeds Size of Raw Data (especially if raw data is 0), the code is packed. The system is allocating empty memory space for the wrapper program to unpack the hidden malicious payload into.'},
 {type:'p', ar:'الأداة في الشريحة: <b>PEview</b> — يعرض حقول IMAGE_SECTION_HEADER للمقارنة: قسم طبيعي (Virtual = Raw تقريباً، مثل 100%) مقابل قسم معبأ (Raw = 0 بينما Virtual كبير، مثل 300%).', en:'The slide tool: PEview — displays IMAGE_SECTION_HEADER fields for comparison: normal section (Virtual ≈ Raw, ~100%) vs packed section (Raw = 0 while Virtual is large, ~300%).'},
 {type:'note', kind:'confusing',
  ar:'لماذا يحدث هذا أصلاً؟ لأن الـ Packer يضع الحمولة مضغوطة (صغيرة على القرص = Raw قريب من صفر) لكنه يحجز مساحة كبيرة في الذاكرة (Virtual) ليفكها فيها. الفجوة بين الرقمين = بصمة التعبئة.',
  en:'Why does this happen? The packer stores the payload compressed (tiny on disk, Raw ≈ 0) but reserves a large memory area (Virtual) to unpack into. The gap between the two numbers = the packing footprint.'},
]
},

/* ---------- Slide 13 ---------- */
{
id:'tri-13',
title:{ar:'كشف الأصول المخفية في الموارد', en:'Uncovering Hidden Assets in Resources'},
blocks:[
 {type:'p', ar:'قسم <span class="term">.rsrc</span> يخزن عناصر الواجهة — القوائم والأيقونات وصناديق الحوار. عرضها بأداة مثل <b>Resource Hacker</b> يكشف فوراً <b>الهوية المزيفة</b> للبرنامج (مثل برنامج يبدو كآلة حاسبة Calculator):', en:'The .rsrc section stores GUI elements — menus, icons, and dialog boxes. Viewing them in a tool like Resource Hacker can instantly identify a program\'s spoofed identity (e.g., looking like a calculator):'},
 {type:'ul', items:[
   {ar:'مثال الشريحة: فتح CALC.EXE في Resource Hacker يعرض: أيقونة، مربع حوار 102 بعنوان "Calculator"، قوائم (Menu 106)، StringTable، Accelerators، Icon Group، وVersion Info.', en:'Slide example: opening CALC.EXE in Resource Hacker shows: icon, dialog 102 titled "Calculator", menu 106, StringTable, Accelerators, Icon Group, Version Info.'},
 ]},
 {type:'note', kind:'warn',
  ar:'⚠️ <b>التهديد</b>: البرمجيات الخبيثة المتطورة كثيراً ما تدمج <b>تنفيذيات خبيثة ثانوية أو تعريفات Rootkit داخل قسم الموارد</b>. وعند التنفيذ، البرمجية الأساسية <b>تستخرج بهدوء وتنشر الحمولة المدمجة</b> (quietly extracts and deploys the embedded payload).',
  en:'The Threat: sophisticated malware frequently embeds secondary malicious executables or rootkit drivers inside the resource section. Upon execution, the primary malware quietly extracts and deploys the embedded payload.'},
 {type:'note', kind:'important',
  ar:'🔥 إذن .rsrc ليس مجرد ديكور — إنه <b>مخبأ حمولات محتمل</b>. خطوة الفحص في البروتوكول: "Check .rsrc for embedded payloads".',
  en:'So .rsrc is not just decoration — it is a potential payload hiding place. The protocol step: "Check .rsrc for embedded payloads."'},
]
},

/* ---------- Slide 14 ---------- */
{
id:'tri-14',
title:{ar:'التوليف: حكاية ملفين', en:'Synthesis: A Tale of Two Files'},
blocks:[
 {type:'p', ar:'المقارنة النهائية بين ملفين — أهم شريحة تدريبية في الوحدة:', en:'The final comparison of two files — the module\'s most important training slide:'},
 {type:'cols', cols:[
   {cls:'vs-red', title:{ar:'😈 PotentialKeylogger.exe', en:'PotentialKeylogger.exe'}, items:[
     {ar:'<b>Imports:</b> عشرات مرئية: <span class="term">SetWindowsHookEx</span> (التقاط ضغطات المفاتيح keystrokes)، <span class="term">RegisterHotKey</span> (وصول واجهة مخفي hidden GUI access)، <span class="term">Advapi32.dll</span> (تعديلات الريجستري).', en:'Imports: dozens visible — SetWindowsHookEx (captures keystrokes), RegisterHotKey (hidden GUI access), Advapi32.dll (registry edits).'},
     {ar:'<b>Strings:</b> <span class="term">Software\\Microsoft\\Windows\\CurrentVersion\\Run</span> (مفتاح التشغيل التلقائي!).', en:'Strings: Software\\Microsoft\\Windows\\CurrentVersion\\Run (the autorun key!).'},
     {ar:'<b>Sections:</b> <span class="term">.text</span> Virtual Size (7AF5) = Raw Data (7C00) — طبيعي.', en:'Sections: .text Virtual Size (7AF5) = Raw Data (7C00) — normal.'},
     {ar:'<b>الاستنتاج:</b> <b>Keylogger محلي غير معبأ</b> مصمم ليعمل عند بدء التشغيل.', en:'Conclusion: an unpacked, local keylogger built to launch at startup.'},
   ]},
   {cls:'vs-gold', title:{ar:'📦 PackedProgram.exe', en:'PackedProgram.exe'}, items:[
     {ar:'<b>Imports:</b> قائمة شديدة القصر: فقط <span class="term">LoadLibraryA</span>, <span class="term">GetProcAddress</span>, <span class="term">VirtualAlloc</span>.', en:'Imports: extremely brief — only LoadLibraryA, GetProcAddress, VirtualAlloc.'},
     {ar:'<b>Strings:</b> <b>لا شيء مقروء</b> (None readable).', en:'Strings: none readable.'},
     {ar:'<b>Sections:</b> أسماء شاذة (<span class="term">Dijfpds</span>)، <span class="term">.text</span> Virtual Size (A000) مقابل Raw Data (0000) — فجوة!', en:'Sections: anomalous names (Dijfpds); .text Virtual Size (A000) vs Raw Data (0000) — the gap!'},
     {ar:'<b>الاستنتاج:</b> <b>معبأ بشدة</b>. يتطلب تحليلاً ديناميكياً أو تفكيكاً يدوياً.', en:'Conclusion: heavily packed. Requires dynamic analysis or manual unpacking.'},
   ]},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 هذه المقارنة هي "قالب الإجابة" لأسئلة التصنيف: <b>Keylogger</b> = imports كثيرة + strings واضحة + أقسام سليمة. <b>Packed</b> = imports ثلاثية فقط + بلا strings + فجوة Virtual/Raw + أسماء أقسام شاذة. إذا أعطوك ملفاً بصفات كهذه، طبق القالب مباشرة.',
  en:'This comparison is the answer template for classification questions: Keylogger = many imports + clear strings + healthy sections. Packed = only the trio imports + no strings + Virtual/Raw gap + anomalous section names. Apply the template to any file with such traits.'},
]
},

/* ---------- Slide 15 ---------- */
{
id:'tri-15',
title:{ar:'بروتوكول الفرز الاستاتيكي الكامل', en:'The Static Analysis Triage Protocol'},
blocks:[
 {type:'p', ar:'الفلوتشارت الرسمي الذي يجمع كل المراحل — <b>احفظه قلباً</b>:', en:'The official flowchart combining every phase — memorize it by heart:'},
 {type:'flow', steps:[
   {t:{ar:'Start', en:'Start'}, d:{ar:'البداية مع ملف مشبوه.', en:'Begin with a suspicious file.'}},
   {t:{ar:'1) Hash File (MD5/SHA-1)', en:'Hash File (MD5/SHA-1)'}, d:{ar:'احسب بصمة الملف أولاً.', en:'Compute the file\'s hash first.'}},
   {t:{ar:'2) Check VirusTotal', en:'Check VirusTotal'}, d:{ar:'استعلم قواعد البيانات المتعددة. <b>هل هو معروف؟ نعم → وثّق (Document) وانتهِ.</b> لا → تابع.', en:'Query the multi-engine databases. Known? Yes → Document. No → continue.'}},
   {t:{ar:'3) Extract Strings (ASCII/Unicode)', en:'Extract Strings (ASCII/Unicode)'}, d:{ar:'هل وجدت نصاً ذا معنى؟ <b>لا → اشتبه بالتعبئة (Suspect Packing)</b>. نعم → تابع.', en:'Meaningful text found? No → Suspect Packing. Yes → continue.'}},
   {t:{ar:'4) Analyze PE Header', en:'Analyze PE Header'}, d:{ar:'شريحة بنية الملف: الترويسات والأقسام.', en:'Dissect the file structure: headers and sections.'}},
   {t:{ar:'5) Run PEiD', en:'Run PEiD'}, d:{ar:'حدد توقيع الحازم.', en:'Identify the packer signature.'}},
   {t:{ar:'6) Use Dependency Walker', en:'Use Dependency Walker'}, d:{ar:'افحص الاستيراد/التصدير.', en:'Inspect imports/exports.'}},
   {t:{ar:'7) Map DLLs to Capabilities', en:'Map DLLs to Capabilities'}, d:{ar:'اربط كل مكتبة بقدرة (Kernel32=ملفات، WSock32=شبكة…).', en:'Link each library to a capability (Kernel32=files, WSock32=network…).'}},
   {t:{ar:'8) Check .text Virtual vs Raw Size', en:'Check .text Virtual vs Raw Size'}, d:{ar:'فجوة = تعبئة.', en:'A gap = packing.'}},
   {t:{ar:'9) Check .rsrc for embedded payloads', en:'Check .rsrc for embedded payloads'}, d:{ar:'ابحث عن تنفيذيات مدمجة.', en:'Look for embedded executables.'}},
   {t:{ar:'10) Escalate to Dynamic Analysis', en:'Escalate to Dynamic Analysis'}, d:{ar:'إذا لزم الأمر، انتقل للتحليل الديناميكي.', en:'If needed, escalate to dynamic analysis.'}},
   {t:{ar:'11) Formulate Final Hypothesis', en:'Formulate Final Hypothesis'}, d:{ar:'صغ الفرضية النهائية.', en:'Form the final hypothesis.'}},
 ]},
 {type:'note', kind:'important',
  ar:'🔥 سؤال الاختبار شبه المؤكد: "رتّب خطوات البروتوكول" أو "أين يأتي PEiD؟" — الترتيب: <b>Hash → VirusTotal → Strings → PE Header → PEiD → Dependency Walker → DLLs→Capabilities → .text Virtual/Raw → .rsrc → Dynamic → Hypothesis</b>. ولاحظ التفرعات: معروف→Document، بلا نصوص→Suspect Packing.',
  en:'Near-certain exam question: "order the protocol steps" or "where does PEiD come?" — the order: Hash → VirusTotal → Strings → PE Header → PEiD → Dependency Walker → DLLs→Capabilities → .text Virtual/Raw → .rsrc → Dynamic → Hypothesis. Note the branches: Known→Document; no text→Suspect Packing.'},
]
},

],
expected: [
 {q:{ar:'ما المراحل الخمس لتشريح التحقيق؟', en:'What are the five phases of the investigation anatomy?'}, a:{ar:'1) Broad Triage (Hashes & AV Scans). 2) Surface Clues (ASCII & Unicode Strings). 3) The Roadblock (Packing & Obfuscation). 4) Deep Dissection (PE Headers & Linking). 5) Synthesis (The Final Hypothesis).', en:'1) Broad Triage (Hashes & AV Scans). 2) Surface Clues (ASCII & Unicode Strings). 3) The Roadblock (Packing & Obfuscation). 4) Deep Dissection (PE Headers & Linking). 5) Synthesis (The Final Hypothesis).'}},
 {q:{ar:'لماذا نستخدم VirusTotal؟ وما فائدة الـ Hash؟', en:'Why use VirusTotal? What is the hash for?'}, a:{ar:'الملفات النادرة/الجديدة تتجاوز المحرك الواحد، لذا VirusTotal يستعلم عدة محركات معاً لتأسيس مدى الخبث. الـ Hash (MD5/SHA-1) بطاقة غير قابلة للتغيير تسمح بمشاركة النتائج والبحث دون تداول البرمجية الحية — عبر أدوات مثل md5deep.', en:'Rare/new files bypass single engines, so VirusTotal queries many engines at once to establish baseline maliciousness. The hash (MD5/SHA-1) is an immutable label enabling sharing/searching without handling live malware — via tools like md5deep.'}},
 {q:{ar:'ما الفرق بين بنية ASCII وUnicode في السلاسل؟', en:'What is the difference between ASCII and Unicode string structures?'}, a:{ar:'ASCII: بايت واحد لكل حرف (BAD = 42 41 44 00). Unicode: بايتان لكل حرف (BAD = 42 00 41 00 44 00 00 00). كلاهما ينتهي بفاصل NULL (00).', en:'ASCII: 1 byte per character (BAD = 42 41 44 00). Unicode: 2 bytes per character (BAD = 42 00 41 00 44 00 00 00). Both end with a NULL terminator (00).'}},
 {q:{ar:'صنّف أنواع السلاسل النصية — وأيها الأثمن؟', en:'Classify string types — which is the most valuable?'}, a:{ar:'1) Invalid (3 أحرف عشوائية من تعليمات CPU — تجاهل). 2) IP Addresses (نقاط C2/تسريب). 3) API Functions & Libraries (مثل GetLayout/GDI32.DLL — تكشف الاعتماديات). 4) Error Messages — الأثمن: تكشف النية (إرسال بريد) والاعتمادية معاً.', en:'1) Invalid (3-letter CPU noise — ignore). 2) IP Addresses (C2/exfiltration). 3) API Functions & Libraries (e.g., GetLayout/GDI32.DLL). 4) Error Messages — most valuable: reveal intent (sending email) AND a dependency.'}},
 {q:{ar:'ما العلامة الحمراء الكبرى في استيرادات الملف المعبأ؟', en:'What is the massive red flag in a packed file\'s imports?'}, a:{ar:'رؤية استيرادين فقط: LoadLibrary وGetProcAddress. البرامج الشرعية تملك آلاف السلاسل، والمعبأ يعرض تقريباً صفراً — لأن برنامج الغلاف (Wrapper) يعمل أولاً ووظيفته فقط فك الحمولة.', en:'Seeing only two imports: LoadLibrary and GetProcAddress. Legitimate programs have thousands of strings; packed ones show almost zero — because a small wrapper runs first whose only job is unpacking the payload.'}},
 {q:{ar:'ما مؤشرات UPX في قراءة PEiD؟', en:'What are the UPX markers in a PEiD readout?'}, a:{ar:'قسم نقطة الدخول UPX1، أول بايتات 60 BE، والنتيجة: Target identified as UPX packing algorithm — UPX 0.89.6 - 1.02 / 1.05 - 2.90 -> Markus & Laszlo. وتحذير: الأدوات المتوقفة قد تحتوي ثغرات — شغلها في بيئات آمنة فقط.', en:'EP section UPX1, first bytes 60 BE, result: "Target identified as UPX packing algorithm — UPX 0.89.6 - 1.02 / 1.05 - 2.90 -> Markus & Laszlo". Warning: discontinued tools may have vulnerabilities — run only in secure environments.'}},
 {q:{ar:'ارسم خريطة PE — وأي قسم ينفذ الكود؟', en:'Draw the PE map — which section executes code?'}, a:{ar:'IMAGE_DOS_HEADER → MS-DOS Stub → IMAGE_NT_HEADERS (Signature + IMAGE_FILE_HEADER: Time Date Stamp, Subsystem Console/GUI) → IMAGE_OPTIONAL_HEADER → الأقسام: .text (تعليمات CPU — القسم الوحيد الذي ينفذ كوداً)، .rdata (بيانات للقراءة فقط: .idata استيراد/.edata تصدير)، .data (بيانات عامة)، .rsrc (أيقونات وقوائم وسلاسل مدمجة).', en:'IMAGE_DOS_HEADER → MS-DOS Stub → IMAGE_NT_HEADERS (Signature + IMAGE_FILE_HEADER: Time Date Stamp, Subsystem Console/GUI) → IMAGE_OPTIONAL_HEADER → sections: .text (CPU instructions — the only section that executes code), .rdata (read-only: .idata imports/.edata exports), .data (global data), .rsrc (icons, menus, embedded strings).'}},
 {q:{ar:'قارن أنواع الربط الثلاثة.', en:'Compare the three linking types.'}, a:{ar:'Static: وقت الترجمة، الكود يُنسخ في EXE، تضخم هائل في الحجم، انتشار منخفض (يمتزج مع كود المؤلف). Runtime: عند الحاجة فقط، انتشار مرتفع جداً في البرمجيات الخبيثة، ووضوح منخفض جداً (LoadLibrary/GetProcAddress تخفي الدوال). Dynamic: وقت التحميل، انتشار مرتفع (معيار الملفات المعبأة)، ووضوح مرتفع (بيان كامل في ترويسة PE).', en:'Static: compile time, code copied into the EXE, massive size increase, low popularity (blends with author code). Runtime: only when needed, very high malware popularity, very low visibility (LoadLibrary/GetProcAddress hide functions). Dynamic: load time, high popularity (standard for packed files), high visibility (full manifest in PE header).'}},
 {q:{ar:'ما الفرق بين Imports وExports؟ وما مؤشر CreateProcessA؟', en:'Imports vs Exports? What does CreateProcessA indicate?'}, a:{ar:'Imports: دوال تستعيرها البرمجية من نظام التشغيل. Exports: دوال تقدمها لبرامج أخرى (يرسمها Dependency Walker). رؤية KERNEL32.DLL تستورد CreateProcessA = مؤشر قوي أن البرمجية ستطلق برامج إضافية مخفية. ومراوغة الـ Ordinal: الاستيراد بالرقم الترتيبي يجرد الاسم المقروء فيضطر المحلل مطابقته مع الـ DLL الأصلي.', en:'Imports: functions the malware borrows from the OS. Exports: functions it provides to others (mapped by Dependency Walker). KERNEL32.DLL importing CreateProcessA strongly suggests launching additional hidden programs. The Ordinal Evasion: importing by number strips the readable name, forcing cross-reference with the original DLL.'}},
 {q:{ar:'ماذا يعني كل من: Kernel32، Advapi32، User32/Gdi32، WSock32/Wininet، Ntdll؟', en:'What does each library indicate: Kernel32, Advapi32, User32/Gdi32, WSock32/Wininet, Ntdll?'}, a:{ar:'Kernel32: وظائف أساسية (ذاكرة/ملفات/عتاد). Advapi32: مدير الخدمات والريجستري. User32/Gdi32: واجهة المستخدم (أزرار/مفاتيح/رسوميات). WSock32/Wininet: شبكات (HTTP/FTP). Ntdll: واجهة النواة — استيرادها المباشر = محاولة مهام مخفية (مثل التلاعب بالعمليات). واللاحقات: Ex = دالة محدثة، A = ASCII، W = Wide/Unicode.', en:'Kernel32: core OS (memory/files/hardware). Advapi32: Service Manager + Registry. User32/Gdi32: UI (buttons/keystrokes/graphics). WSock32/Wininet: networking (HTTP/FTP). Ntdll: kernel interface — direct import = hidden tasks (e.g., process manipulation). Suffixes: Ex = updated, A = ASCII, W = Wide/Unicode.'}},
 {q:{ar:'ما هو "الدليل القاطع" على التعبئة في الأقسام؟ ولماذا؟', en:'What is the smoking gun for packing in sections, and why?'}, a:{ar:'إذا تجاوزت Virtual Size بكثير Size of Raw Data (خاصة Raw = 0) فالكود معبأ — النظام يحجز ذاكرة فارغة ليحشو فيها الغلاف الحمولة المخفية عند الفك. القيمتان يجب أن تكونا متطابقتين تقريباً (تُفحص بـ PEview).', en:'If Virtual Size vastly exceeds Size of Raw Data (especially raw = 0), the code is packed — the system allocates empty memory for the wrapper to unpack the hidden payload into. The two values should be nearly identical (checked with PEview).'}},
 {q:{ar:'ما خطر قسم .rsrc؟', en:'What is the danger of the .rsrc section?'}, a:{ar:'يحمل عناصر الواجهة (قوائم/أيقونات/حوارات) — وResource Hacker يكشف الهوية المزيفة (مثل التظاهر بكونه آلة حاسبة). الخطر: البرمجيات المتطورة تدمج تنفيذيات ثانوية أو Rootkit Drivers داخل الموارد، وتستخرجها وتنشرها بهدوء عند التنفيذ.', en:'It holds GUI elements (menus/icons/dialogs) — Resource Hacker reveals spoofed identities (e.g., posing as a calculator). The danger: sophisticated malware embeds secondary executables or rootkit drivers inside resources, quietly extracting and deploying them on execution.'}},
 {q:{ar:'قارن PotentialKeylogger.exe مع PackedProgram.exe.', en:'Compare PotentialKeylogger.exe with PackedProgram.exe.'}, a:{ar:'Keylogger: عشرات الاستيرادات (SetWindowsHookEx لالتقاط المفاتيح، RegisterHotKey، Advapi32 للريجستري) + strings فيها مفتاح Run للتشغيل التلقائي + .text سليم (7AF5=7C00) → Keylogger محلي غير معبأ يعمل عند بدء التشغيل. PackedProgram: فقط LoadLibraryA/GetProcAddress/VirtualAlloc + بلا strings + أسماء أقسام شاذة (Dijfpds) + فجوة .text (Virtual A000 مقابل Raw 0000) → معبأ بشدة يتطلب تحليلاً ديناميكياً أو تفكيكاً يدوياً.', en:'Keylogger: dozens of imports (SetWindowsHookEx for keystrokes, RegisterHotKey, Advapi32 for registry) + strings containing the Run autorun key + healthy .text (7AF5=7C00) → unpacked local keylogger launching at startup. PackedProgram: only LoadLibraryA/GetProcAddress/VirtualAlloc + no strings + anomalous section names (Dijfpds) + .text gap (Virtual A000 vs Raw 0000) → heavily packed; needs dynamic analysis or manual unpacking.'}},
 {q:{ar:'رتّب بروتوكول الفرز الاستاتيكي كاملاً.', en:'Order the full static triage protocol.'}, a:{ar:'Start → Hash File (MD5/SHA-1) → Check VirusTotal → (معروف؟ → Document) → Extract Strings (لا نصوص → Suspect Packing) → Analyze PE Header → Run PEiD → Use Dependency Walker → Map DLLs to Capabilities → Check .text Virtual vs Raw Size → Check .rsrc for embedded payloads → Escalate to Dynamic Analysis → Formulate Final Hypothesis.', en:'Start → Hash File (MD5/SHA-1) → Check VirusTotal → (known? → Document) → Extract Strings (no text → Suspect Packing) → Analyze PE Header → Run PEiD → Use Dependency Walker → Map DLLs to Capabilities → Check .text Virtual vs Raw Size → Check .rsrc → Escalate to Dynamic Analysis → Formulate Final Hypothesis.'}},
],
});
