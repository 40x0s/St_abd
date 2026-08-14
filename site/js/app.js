/* Malware Analysis Mastery Platform - Eng. Abdulkareem AlBashiri */
/* Data extracted from 5 PDFs with bilingual explanations */

const MODULES = [
{
 id: 'static_triage',
 folder: 'Static_Malware_Triage',
 title_en: 'The Forensic Playbook - Static Malware Triage',
 title_ar: 'دليل الطب الشرعي الرقمي - الفرز الثابت للبرمجيات الخبيثة',
 desc_en: 'A diagnostic workflow for static analysis of malicious software.',
 desc_ar: 'سير عمل تشخيصي للتحليل الثابت للبرمجيات الخبيثة دون تشغيلها.',
 count: 15,
 slides: [
  { n:1, title_en:'The Forensic Playbook', title_ar:'دفتر اللعب الجنائي', en:'A diagnostic workflow for the static analysis of malicious software. Instructor: Eng. Abdulkareem AlBashiri. init static_triage_protocol.exe (STATUS: SECURE ENVIRONMENT)', ar:'منهج تشخيصي متكامل للتحليل الثابت (Static Analysis) دون تشغيل الملف. يعمل في بيئة آمنة (VM).', explain_ar:'يا بطل، الفكرة كلها: قبل ما تشغل فيروس، تقدر تفحصه وتطلع معلومات خطيرة بدون ما تصيب جهازك. هذا كله static. زي الطبيب الشرعي يفحص الجثة بدون ما يصحيها.', explain_en:'Static analysis = examining malware without executing. Safe, fast, first-line triage.', important:['Static analysis = no execution','Secure Environment mandatory','Hash is digital fingerprint'], notes:'لا تنسى دائماً افحص في VM معزول. Static يوفر 80% من المعلومات.' },
  { n:2, title_en:'The Anatomy of an Investigation', title_ar:'تشريح التحقيق - 5 مراحل', en:'Phase1 Broad Triage - Hashes & AV Scans. Phase2 Surface Clues - ASCII & Unicode Strings. Phase3 Roadblock - Packing & Obfuscation. Phase4 Deep Dissection - PE Headers & Linking. Phase5 Synthesis - Final Hypothesis.', ar:'5 مراحل مرتبة: 1- فحص أولي واسع (هاش + انتي فيروس) 2- خيوط سطحية (نصوص مقروءة) 3- العوائق (التغليف والتشويش) 4- التشريح العميق (هيكل PE) 5- التجميع والاستنتاج.', explain_ar:'احفظ الترتيب هذا 100% بيدخل الامتحان! Triage -> Surface -> Roadblock -> Dissection -> Synthesis. زي تحقيق جريمة بالتسلسل.', explain_en:'Sequential flow; you cannot jump Phase3 without Phase2. Each phase filters.', important:['5 Phases order is exam-critical','Broad Triage first','Synthesis last = hypothesis'], notes:'سؤال متوقع: رتب المراحل. الجواب بالترتيب المذكور.' },
  { n:3, title_en:'Extracting the Digital Fingerprint', title_ar:'استخراج البصمة الرقمية', en:'AV Scanning: Antivirus relies on signatures & heuristics. VirusTotal queries multiple engines to establish baseline maliciousness. Hashing: MD5/SHA-1 immutable label, share findings without handling live malware. Tools: md5deep, hash 373e7a863a1a345c60edb9e2e0ec32311, wMIDS', ar:'فحص انتي فيروس: لا تعتمد على محرك واحد، استخدم VirusTotal (70+ محرك). الهاش: بصمة تشفيرية فريدة MD5/SHA1، تشاركها مع المحللين بدون ما ترسل الفيروس نفسه. مثال: md5deep c:\\WINDOWS\\system32\\sol.exe يعطي 373e7...', explain_ar:'MD5 طوله 32 حرف hex. لو تغير حرف واحد في الملف يتغير الهاش كله. VirusTotal مهم لمعرفة هل الفيروس معروف ولا جديد. تغليف الملف يغير الهاش لذلك يتهرب من التوقيعات.', explain_en:'Cryptographic hash = immutable ID. Packed file changes hash -> evades signature detection.', important:['VirusTotal = multi-engine','MD5 32 hex chars','Hashing allows IOC sharing safely'], notes:'ملاحظة: الهاش لا يكفي لوحده للملفات الجديدة (Zero-day).' },
  { n:4, title_en:'Scraping the Surface for Actionable Strings', title_ar:'كشط السطح بحثاً عن النصوص', en:'A program contains readable text strings if it prints a message, connects to a URL, or accesses a file. Analyzing these provides behavioral hints. Strings search tools scan for sequences ending in NULL terminator (00). ASCII Structure 1 byte/char [42][41][44][00] = BAD. Unicode Structure 2 bytes/char [42][00][41][00][44][00][00][00]', ar:'أي برنامج فيه نص مقروء إذا يطبع رسالة أو يتصل برابط أو يفتح ملف. أدوات strings تبحث عن تسلسل ينتهي بـ 00. ASCII: كل حرف بايت واحد + 00. Unicode: كل حرف بايتين (حرف + 00) + نهاية 00 00.', explain_ar:'لو شفت strings كثيرة واضحة يعني الملف غير مضغوط. لو قليلة جداً يعني packed. مثال BAD في ASCII = 0x42 0x41 0x44 0x00. في Unicode = 0x42 0x00 0x41 0x00...', explain_en:'NULL terminator marks string end. ASCII = 1 byte, Unicode = 2 bytes (UTF-16LE).', important:['NULL = 00','ASCII 1 byte, Unicode 2 bytes','Lots of strings = unpacked, few = packed'], notes:'أداة strings.exe من Sysinternals أساسية.' },
  { n:5, title_en:'Separating Signal from Noise', title_ar:'فصل الإشارة عن الضوضاء', en:'C:\\>strings bp6.ex_ VP3 VW3 t$@ D$4 (Invalid - 3-letter CPU artifacts, ignore). 99.124.22.1 IP -> C2. GetLayout, GDI32.DLL API & Libraries -> graphics library. Mail system DLL is invalid.!Send Mail failed to send message. -> Error messages most valuable, reveals intent (sending email) and dependency.', ar:'فلترة: نصوص 3 حروف عشوائية مثل VP3 نتيجة تعليمات CPU تجاهلها. IP مثل 99.124.22.1 = احتمال سيرفر تحكم C2. API مثل GetLayout + GDI32 = يعتمد على مكتبة الرسوميات. رسائل الخطأ أثمن شيء: تكشف النية (إرسال إيميل) والاعتماديات.', explain_ar:'مهم جداً بالاختبار: ما هي أنواع النصوص؟ 1- ضجيج (تجاهل) 2- IP (دليل C2) 3- API/DLL (سلوك) 4- رسائل خطأ (الأغلى). الكيلوجر مثال يظهر إرسال إيميل.', explain_en:'Value hierarchy: Error > IP/API > Noise. Error messages reveal attacker intent directly.', important:['Invalid 3-letter ignore','IP = C2 indicator','Error messages most valuable ⭐'], notes:'سؤال: أي نوع نص الأكثر قيمة؟ الجواب: رسائل الخطأ.' },
  { n:6, title_en:'Dissecting the Portable Executable (PE)', title_ar:'تشريح الملف التنفيذي المحمول PE', en:'svchost.ex_ IMAGE_DOS_HEADER, MS-DOS Stub, IMAGE_NT_HEADERS (Signature, FILE_HEADER, OPTIONAL_HEADER), IMAGE_SECTION_HEADERS, Sections: .text (CPU instructions, only executable), .rdata (read-only, import .idata, export .edata), .data (global data), .rsrc (icons, menus, embedded strings). Contains metadata, compile time (Time Date Stamp), Subsystem (Console vs GUI)', ar:'هيكل PE: رأس DOS + stub + رأس NT (توقيع + ملف + اختياري) + جداول الأقسام. الأقسام: .text = كود CPU الوحيد القابل للتنفيذ ⭐، .rdata = بيانات للقراءة فقط فيها الاستيراد والتصدير، .data = بيانات عامة، .rsrc = أيقونات وقوائم ونصوص مضمنة. فيه ميتاداتا وقت التجميع ونوع الواجهة.', explain_ar:'تخيل PE كعمارة: الأساس DOS Header، والأدوار الأقسام. .text هو أهم دور فيه المطبخ (الكود). لو .text حجمه 0 على القرص لكن كبير في الذاكرة = ملف مضغوط!', explain_en:'PE Anatomy Map is core. .text is only executable; others data. TimeDateStamp reveals when compiled (can be faked).', important:['.text only executes ⭐','.rdata = imports','.rsrc = icons & can hide payload','.TimeDateStamp = compile time'], notes:'أداة PEview / CFF Explorer لرؤية الهيكل.' },
  { n:7, title_en:'Identifying the Wrapper Using PEiD', title_ar:'تحديد الغلاف بـ PEiD', en:'Before unpacking, must identify packer/compiler. PEiD scans vs database of known signatures. File: C:\\malware\\orig_af2.ex_ Entrypoint 0000EEA0 EP Section UPX1 First Bytes 60,BE,15,A0 Linker Info 6.0 Subsystem Win32 console Diagnostic: UPX 0.89.6 - 1.02 / 1.05 - 2.90 -> Markus & Laszlo Next Steps: upx -d PackedProgram.exe to strip vault door. Warning: Discontinued tools like PEiD may contain vulns; run only in secure env.', ar:'قبل فك الضغط لازم تعرف نوع الضاغط. PEiD يقارن البصمة بقاعدة بيانات. هنا كشف UPX. نقطة الدخول في قسم UPX1 علامة واضحة. بعدها تفك بـ upx -d. تحذير: PEiD قديم وفيه ثغرات، شغله فقط في بيئة آمنة.', explain_ar:'علامات التغليف: اسم قسم غريب مثل UPX1، نقطة دخول في قسم غريب، عدد استيرادات قليل جداً. UPX سهل الفك، لكن غيره صعب.', explain_en:'EP Section = UPX1 is smoking gun for UPX. upx -d is quick unpack for standard UPX.', important:['PEiD signature scan','UPX1 section = packed','upx -d command ⭐','Run PEiD only in VM'], notes:'أداة حديثة بديلة: Detect It Easy (DIE).' },
  { n:8, title_en:'The Analyst\'s Roadblock: Packed Malware', title_ar:'عقبة المحلل: البرمجيات المغلفة', en:'Core Concept: Malware authors compress or hide executables to blind static analysis. Legitimate have thousands of strings; packed shows almost zero. Mechanism: When packed file executed, small wrapper runs first, decompresses hidden payload in memory and transfers execution to it. X-ray Vault: Normal Executable transparent, Packed Executable opaque wrapper. Analyst Alert: Packed files typically reveal only two imports: LoadLibrary and GetProcAddress. Seeing only these is massive red flag.', ar:'المفهوم: المجرمون يضغطون/يخفون الملف ليعمي أدوات التحليل الثابت. الطبيعي فيه آلاف النصوص، المضغوط صفر تقريباً. الآلية: عند التشغيل برنامج غلاف صغير يفك ضغط الحمولة المخفية في الذاكرة وينقل التنفيذ لها. تنبيه: الملف المضغوط يظهر استيرادين فقط: LoadLibrary و GetProcAddress، رؤيتهما علامة خطر ضخمة.', explain_ar:'فكرة الصندوق الأسود: الملف المضغوط زي خزنة مقفلة. التحليل الثابت يشوف الخزنة فقط، ما يشوف داخلها. لازم تدهور ديناميكي أو تفك يدوي. قلة الاستيرادات = packed!', explain_en:'Packed = anti-static. Wrapper stub decompresses payload at runtime (in memory). 2 imports = LoadLibrary/GetProcAddress = packed indicator.', important:['Packed = few strings','Wrapper unpacks in memory ⭐','2 imports only = red flag ⭐'], notes:'سؤال متوقع 99%: كيف تعرف الملف packed؟ 3 دلائل: قلة النصوص، قسم UPX، استيرادين فقط.' },
  { n:9, title_en:'Tracing Dynamic Imports and Exports', title_ar:'تتبع الاستيراد والتصدير الديناميكي', en:'Imports functions malware borrows from OS. Exports functions malware provides to others. Dependency Walker maps connections. Key Indicator: Seeing KERNEL32.DLL importing CreateProcessA strongly suggests malware will launch additional hidden programs. The Ordinal Evasion: Malware authors sometimes import by numerical Ordinal rather than by name. This strips readable name from executable, requiring analyst to cross-reference ordinal number back to original DLL.', ar:'الاستيراد: دوال يستعيرها الملف من نظام التشغيل. التصدير: دوال يقدمها للآخرين. أداة Dependency Walker ترسم الخريطة. مؤشر: KERNEL32 مع CreateProcessA = سيطلق برامج مخفية. مراوغة Ordinal: المهاجم يستورد برقم بدلاً من اسم لإخفاء الدالة، يضطر المحلل يرجع للـ DLL الأصلية ليعرف اسم الدالة برقمها.', explain_ar:'مثال: لو شفت CreateProcessA اعرف أنه بيفتح بروسس جديد. لو شفت WriteProcessMemory + CreateRemoteThread = حقن! Ordinal إخفاء متقدم.', explain_en:'CreateProcessA = process creation. Ordinal import hides names; need to lookup in DLL.', important:['Imports = from OS, Exports = to others','CreateProcessA = launches programs','Ordinal = evasion by number ⭐'], notes:'أداة Dependency Walker قديمة لكنها مفيدة، بديلها CFF Explorer.' },
  { n:10, title_en:'The Linking Visibility Matrix', title_ar:'مصفوفة رؤية الربط', en:'Static Linking: Compile time (Code copied into EXE). Massive file size increase. Very Low visibility (Blends with author code) X. Runtime Linking: Only when function is needed. Very High popularity in Malware (Standard for packed files). Low visibility (Uses LoadLibrary/GetProcAddress to hide actual functions) ⚠️. Dynamic Linking: Program load time. High popularity in Malware. High visibility (Full manifest listed in PE Header) ✅', ar:'الربط الثابت: وقت التجميع ينسخ الكود كله داخل EXE، الحجم ضخم، الرؤية منخفضة جداً (يختلط بكود المهاجم). الربط وقت التشغيل: فقط عند الحاجة، منتشر جداً في البرمجيات الخبيثة ومعيار للملفات المضغوطة، رؤية منخفضة يستخدم LoadLibrary لتخبئة الدوال. الربط الديناميكي: وقت تحميل البرنامج، منتشر، رؤية عالية لأنه قائمة كاملة في رأس PE.', explain_ar:'أهم جدول للحفظ! Static = سيء للكشف. Runtime = يستخدمه الفيروسات المغلفة لإخفاء الدوال. Dynamic = واضح للمحلل لأنه مذكور في PE.', explain_en:'Exam matrix: Static=compile+low vis, Runtime=when needed+low vis+packed standard, Dynamic=load time+high vis.', important:['Static = code copied, low vis','Runtime = LoadLibrary/GetProcAddress ⭐','Dynamic = high vis, PE Header lists'], notes:'احفظ الجدول بالترتيب، سؤال مضمون.' },
  { n:11, title_en:'Behavioral Diagnostic Matrix: Common Libraries', title_ar:'مصفوفة التشخيص السلوكي - المكتبات الشائعة', en:'Kernel32.dll Core OS - Memory, files, hardware. Advapi32.dll Advanced core - Service Manager and Registry. User32.dll / Gdi32.dll User Interface - Buttons, keystrokes, graphics. WSock32.dll / Wininet.dll Networking - HTTP, FTP and direct connections. Ntdll.dll Windows kernel interface - If imported directly, author attempting tasks normally hidden from standard programs (e.g., manipulating processes). Nomenclature: Ex suffix = updated Microsoft function. A (ASCII) or W (Wide/Unicode) suffix denotes string parameter formats.', ar:'Kernel32 = وظائف أساسية ذاكرة ملفات عتاد. Advapi32 = خدمات متقدمة مدير الخدمات والريجستري. User32/Gdi32 = واجهة مستخدم أزرار ضغطات مفاتيح رسوميات. WSock32/Wininet = شبكات HTTP FTP. Ntdll = واجهة النواة، لو تم استيرادها مباشرة يعني الكاتب يحاول مهام مخفية عادة عن البرامج العادية مثل التلاعب بالبروسس. تسمية: Ex = محدث، A = ASCII، W = Unicode.', explain_ar:'لو شفت Advapi32 + RegOpenKey = يلعب في الريجستري (ثبات). User32 + SetWindowsHookEx = كيلوجر! Wininet + HttpOpenRequest = يتصل إنترنت. Ntdll = خطير!', explain_en:'DLL to capability mapping is key for hypothesis. Ex = extended, A/W string type.', important:['Kernel32 = core','Advapi32 = Registry/Service','User32 = keylogger ⭐','WSock/Wininet = network','Ntdll direct = hidden tasks ⭐','Ex/A/W naming'], notes:'سؤال: ماذا يعني استيراد User32 مع SetWindowsHookEx؟ كيلوجر.' },
  { n:12, title_en:'Synthesis: A Tale of Two Files', title_ar:'التجميع: قصة ملفين', en:'PotentialKeylogger.exe Imports: Dozens visible. SetWindowsHookEx (captures keystrokes), RegisterHotKey (hidden GUI access), Advapi32.dll (Registry edits). Strings: Software\\Microsoft\\Windows\\CurrentVersion\\Run. Sections: .text Virtual Size (7AF5) ≈ Raw Data (7C00). Conclusion: An unpacked, local keylogger built to launch at startup. PackedProgram.exe Imports: Extremely brief. Only LoadLibraryA, GetProcAddress, VirtualAlloc. Strings: None readable. Sections: Anomalous names (Dijfpds). .text Virtual Size (A000) vs Raw Data (0000). Conclusion: Heavily packed. Requires dynamic analysis or manual unpacking.', ar:'ملف كيلوجر محتمل: استيرادات بالعشرات (SetWindowsHookEx يلتقط ضربات، RegisterHotKey وصول واجهة مخفي، Advapi32 تعديل ريجستري). نصوص: مسار Run للثبات عند بدء التشغيل. الأقسام: الحجم الافتراضي ≈ الخام (طبيعي). الاستنتاج: كيلوجر غير مضغوط يطلق عند الإقلاع. ملف مضغوط: استيرادات قليلة جداً فقط 3 دوال، لا نصوص، أقسام بأسماء غريبة، الحجم الافتراضي A000 مقابل الخام 0000 (فرق ضخم). الاستنتاج: مضغوط بشدة يحتاج تحليل ديناميكي.', explain_ar:'قارن: لو Virtual ≈ Raw = طبيعي. لو Virtual >> Raw و Raw=0 = مضغوط! مسار ...\\Run يعني persistence. هذا المثال يلخص كل الكورس.', explain_en:'Tale of Two Files is synthesis exam. Check imports count, strings, section sizes to decide packed vs not.', important:['Virtual ≈ Raw = normal','Virtual >> Raw & Raw 0 = packed ⭐','...\\Run = persistence','SetWindowsHookEx = keylogger'], notes:'احفظ الجدولين للمقارنة.' },
  { n:13, title_en:'The Static Analysis Triage Protocol', title_ar:'بروتوكول الفرز للتحليل الثابت', en:'Start -> Hash File (MD5/SHA-1) -> Check VirusTotal -> Known? Yes -> Document. No -> Extract Strings (ASCII/Unicode) -> Meaningful text found? Yes -> Analyze PE Header -> Use Dependency Walker -> Map DLLs to Capabilities -> Check .rsrc for embedded payloads -> Formulate Final Hypothesis. No -> Suspect Packing -> Run PEiD -> Check .text Virtual vs Raw Size -> Escalate to Dynamic Analysis', ar:'ابدأ -> هاش الملف -> افحص VirusTotal -> معروف؟ نعم وثق. لا -> استخرج النصوص -> نص مفيد موجود؟ نعم -> حلل رأس PE -> استخدم Dependency Walker -> اربط DLL بالقدرات -> افحص .rsrc للحمولات المضمنة -> صغ الفرضية النهائية. لا يوجد نص مفيد -> اشتبه تغليف -> شغل PEiD -> افحص Virtual مقابل Raw -> صعد للتحليل الديناميكي.', explain_ar:'خريطة طريق خطوة بخطوة تحفظها كاملة! هذا البروتوكول هو الإجابة لأي سؤال عملي عن خطوات التحليل الثابت.', explain_en:'Flowchart is entire static triage process. Decision point: meaningful text? Determines packed vs unpack.', important:['Flowchart order ⭐','If no meaningful strings -> packing suspicion','Final paths: Final Hypothesis vs Escalate to Dynamic'], notes:'ارسمه في الامتحان لو طلب خطوات.' },
  { n:14, title_en:'Hunting Footprint Anomalies', title_ar:'صيد شذوذ البصمات', en:'Concept: PE headers define how much space a section requires on disk (Size of Raw Data) versus memory when running (Virtual Size). These values should be nearly identical. RAW EVIDENCE: PEview Analysis IMAGE_SECTION_HEADER .text. Anomaly Visualizer: Normal Section Size on Disk 100% Virtual Size 100%. Packed Section Size on Disk 0 Virtual Size 300%. Smoking Gun: If Virtual Size vastly exceeds Size of Raw Data (especially if raw data is 0), the code is packed. System allocating empty memory space for wrapper to unpack hidden payload into.', ar:'المفهوم: رأس PE يحدد حجم القسم على القرص مقابل الذاكرة. المفروض متطابقين تقريباً. الدليل: في الحالة الطبيعية 100% مقابل 100%. في المغلف: على القرص 0 والافتراضي 300%. الدليل القاطع: إذا Virtual أكبر بكثير من Raw وخاصة إذا Raw صفر، الكود مضغوط. النظام يخصص ذاكرة فارغة للغلاف ليفك فيها الحمولة.', explain_ar:'أهم كشف للتغليف: قارن الحجمين. مثال: .text Raw 0 لكن Virtual A000 يعني أنه سيملأه عند التشغيل بالكود المفكوك. هذا دليل لا يكذب.', explain_en:'Virtual vs Raw size mismatch is primary packed detection. Raw 0 = definite packing.', important:['Raw vs Virtual should be equal ⭐','Raw 0 + Virtual large = packed smoking gun','Wrapper needs empty memory to unpack'], notes:'أداة PEview تظهر الفرق مباشرة.' },
  { n:15, title_en:'Uncovering Hidden Assets in Resources', title_ar:'كشف الأصول المخفية في الموارد', en:'The .rsrc section stores GUI elements-menus, icons, dialog boxes. Viewing these in a tool like Resource Hacker can instantly identify a program\'s spoofed identity (e.g., looking like a calculator). The Threat: Sophisticated malware frequently embeds secondary malicious executables or rootkit drivers inside the resource section. Upon execution, primary malware quietly extracts and deploys the embedded payload. Example: Resource Hacker - C:\\WINDOWS\\SYSTEM32\\CALC.EXE Dialog 102 Calculator', ar:'.rsrc يخزن عناصر الواجهة قوائم أيقونات حوارات. عرضه بـ Resource Hacker يكشف الهوية المزيفة (مثلاً يتنكر كآلة حاسبة). التهديد: برمجيات متطورة تضمن ملفات تنفيذية ثانوية أو تعريفات روتكيت داخل قسم الموارد. عند التشغيل، البرمجية الأساسية تستخرج وتنشر الحمولة بهدوء. مثال آلة حاسبة شكلاً لكن بداخلها خبيث.', explain_ar:'الريسورس مكان ممتاز لإخفاء فيروس ثاني. الفحص يكشف التنكر. لو شفت أيقونة حاسبة لكن السلوك شبكي = مزيف!', explain_en:'.rsrc can hide second stage. Spoofed identity via icons. Check Resource Hacker for embedded EXEs.', important:['.rsrc = GUI + can hide payload ⭐','Resource Hacker tool','Spoofed identity detection'], notes:'سؤال: أين يخفي المهاجم ملف ثانوي؟ الجواب: .rsrc' }
 ]
},
{
 id: 'decoding',
 folder: 'Decoding_the_Machine',
 title_en: 'Decoding the Machine - Intro to Reverse Engineering',
 title_ar: 'فك شفرة الآلة - مقدمة في الهندسة العكسية',
 desc_en: 'Understanding compilation vs reverse engineering, CPU, processes, Windows ecosystem.',
 desc_ar: 'فهم الترجمة من كود بشري لآلة والعكس، وبيئة عمل المعالج.',
 count: 15,
 slides: [
  { n:1, title_en:'Decoding the Machine', title_ar:'فك شفرة الآلة', en:'An Introduction to Reverse Engineering Instructor Eng. Abdulkareem AlBashiri RAW BINARY INPUT 0000 0001 0101 0000... DECODING LENS & DISASSEMBLY UNIT DISASSEMBLED LOGIC OUTPUT Decodims Raw Epsolation Disassembled Loader Disassembled Encider Moobility Report uity Data Unication Datemilling', ar:'مقدمة في الهندسة العكسية. مدخل: ثنائي خام 0 و1، عدسة فك وتحليل، مخرجات: كود مفكك، تحميل، تشفير، تنقلية، تقارير، توحيد بيانات.', explain_ar:'الهندسة العكسية زي تفكيك آلة بدون كتالوج. تأخذ 0 و1 وتحولها لمنطق مفهوم.', explain_en:'Reverse engineering decodes binary to understandable logic.', important:['Reverse = decode binary'], notes:'' },
  { n:2, title_en:'The Translation Pipeline', title_ar:'خط أنابيب الترجمة', en:'Compilation: Source Code (C/C++) -> Compiler -> Machine Code (Unreadable Binary). Reverse Engineering: Machine Code -> Disassembler (High-accuracy Assembly language) -> Decompiler (Approximated Source Code e.g., C#). Note: While decompilers reconstruct .NET languages with high accuracy, C/C++ decompilation is an approximation. The ultimate ground truth is always the Assembly language provided by the disassembler.', ar:'التجميع: كود مصدري C/C++ -> مترجم Compiler -> كود آلة غير مقروء. الهندسة العكسية: كود آلة -> مفكك Disassembler (لغة تجميع دقيقة عالية) -> فك تجميع Decompiler (كود مصدري تقريبي مثل C#). ملاحظة: Decompiler لـ .NET دقيق جداً، لكن C/C++ تقريبي. الحقيقة المطلقة دائماً هي لغة التجميع من المفكك.', explain_ar:'مهم جداً: المفكك يعطيك Assembly دقيق 100%، المفكك العكسي Decompiler يعطيك C تخميني. لذلك في الامتحان: ما هي الحقيقة النهائية؟ Assembly!', explain_en:'Decompiler .NET high accuracy, C/C++ approximation. Disassembler assembly is ground truth.', important:['Compiler Source->Machine','Disassembler Machine->Assembly accurate ⭐','Decompiler approximate for C/C++','.NET high accuracy, C++ low'], notes:'IDA Pro F5 يعطي pseudocode تقريبي.' },
  { n:3, title_en:'The Five Theaters of Reverse Engineering', title_ar:'ميادين الهندسة العكسية الخمسة', en:'Malware Analysis: Static/Dynamic to extract IOCs, write YARA/Sigma rules for EDRs, build ransomware decrypters. Vulnerability & Exploit Dev: Discovering memory flaws to trigger binary exploits, either to breach systems or patch security gaps. Software Cracking: Manipulating license checks and testing DRM protection mechanisms against piracy. Mobile App Security: Network and source code analysis for iOS/Android to patch vulnerabilities. Firmware & IoT Security: Extracting and analyzing low-level code embedded directly in hardware components.', ar:'تحليل برمجيات خبيثة: استخراج مؤشرات اختراق وكتابة قواعد YARA. اكتشاف ثغرات واستغلال: ثغرات ذاكرة لاستغلال ثنائي. كسر البرمجيات: التلاعب بفحص التراخيص واختبار حماية DRM. أمن تطبيقات الموبايل: تحليل شبكة وكود لـ iOS/Android. أمن الفيرموير وإنترنت الأشياء: استخراج تحليل كود منخفض المستوى مضمن في العتاد.', explain_ar:'5 استخدامات للهندسة العكسية. في كورسنا نركز على الأول: Malware Analysis.', explain_en:'Five domains, but malware analysis is focus.', important:['5 Theaters list ⭐','Malware = IOCs, YARA'], notes:'' },
  { n:4, title_en:'The Windows Ecosystem', title_ar:'نظام ويندوز كيف البرنامج يكلم النظام', en:'Application (The Surface), Windows API (KERNEL32.DLL, USER32.DLL, GDI32.DLL, NTDLL.DLL, NTL.DLL), Hardware/OS Core (gears, CPU, RAM), The Registry Central nervous system database holding core settings, security data, user configurations. Key Insight: Reverse engineers track API calls to deduce an application\'s behavior without needing the source code—monitoring exactly how it asks Windows to act on its behalf.', ar:'التطبيق (السطح)، واجهة برمجة ويندوز API (طبقة وسيطة فيها DLLs)، العتاد ونواة النظام، الريجستري جهاز عصبي مركزي يحوي إعدادات أساسية وأمان وتكوينات المستخدم. الفهم المفتاحي: المهندس العكسي يتتبع استدعاءات API ليستنتج سلوك التطبيق بدون كود مصدري.', explain_ar:'التطبيق لا يكلم الهاردوير مباشرة، يكلم API و API يكلم النواة. لذلك تتبع API يكشف النية.', explain_en:'App -> Windows API -> OS Core. Registry central DB. Track API calls = deduce behavior.', important:['Windows API layer','Registry = central nervous system ⭐','Track API calls = no source needed'], notes:'' },
  { n:5, title_en:'Anatomy of Execution: Process vs. Thread', title_ar:'تشريح التنفيذ: العملية مقابل الخيط', en:'Process: A static program becomes a dynamic process when the OS allocates it memory and a PID. The Process box: Memory Space, Resources, PID. The Threads: Independent Execution Flows. Threads: The smallest, lightweight units of execution. They share the process\'s memory but execute tasks independently.', ar:'العملية: البرنامج الثابت يصبح عملية ديناميكية عندما يخصص له النظام ذاكرة ومعرف PID. صندوق العملية: مساحة ذاكرة، موارد، PID. الخيوط: تدفقات تنفيذ مستقلة. الخيط: أصغر وحدة تنفيذ خفيفة، تشارك ذاكرة العملية لكن تنفذ مهام بشكل مستقل.', explain_ar:'العملية = مصنع، الخيوط = عمال داخل المصنع يشاركون نفس المساحة. PID رقم المصنع.', explain_en:'Process = container with PID + memory. Threads = lightweight workers sharing memory.', important:['Process needs PID + memory','Thread shares memory','Process = static->dynamic when executed'], notes:'سؤال: ما الفرق؟' },
  { n:6, title_en:'The CPU\'s Workspace: x86 32-Bit Architecture', title_ar:'مساحة عمل المعالج: معمارية x86 32 بت', en:'General Purpose: EAX Arithmetic/Return values, EBX General operations, ECX Loop Counter, EDX Arithmetic. Pointers & Indexes: ESI Source address, EDI Destination address, EBP Stack Base, ESP Stack Top. Control: EIP Next Instruction Pointer (Critical for exploits), EFLAGS Status flags (e.g., Zero Flag). ALU inside CPU.', ar:'أغراض عامة: EAX حساب/قيم إرجاع، EBX عمليات عامة، ECX عداد حلقات، EDX حساب. المؤشرات والفهارس: ESI عنوان مصدر، EDI عنوان هدف، EBP قاعدة المكدس، ESP قمة المكدس. التحكم: EIP مؤشر التعليمات التالية (حاسم للاستغلال)، EFLAGS أعلام حالة (مثل علم الصفر).', explain_ar:'احفظ السجلات الأربعة الرئيسية: EAX ECX (عداد) ESI مصدر EDI هدف EBP ESP للمكدس EIP للاختراقات.', explain_en:'Registers breakdown critical. EIP controls execution flow; overwrite EIP = exploit.', important:['EAX return','ECX loop counter ⭐','ESI source, EDI dest','EBP base, ESP top','EIP next instruction critical for exploits ⭐'], notes:'غالباً يسأل عن EIP و ECX.' },
  { n:7, title_en:'The Memory Landscape: Structuring the Stack and Heap', title_ar:'مشهد الذاكرة: تنظيم المكدس والكومة', en:'The Stack: pointers, byte, short, int LIFO (Last In, First Out) Stores value types and addresses. Fast, rigid, orderly. The Heap: Stores reference types. Dynamic, unstructured data clusters whose references live in the Stack. Diagram: Stack fast ordered boxes, Heap messy network.', ar:'المكدس: يخزن أنواع القيم والعناوين (مؤشرات، بايت، شورت، انت). سريع مرتب صارم LIFO آخر داخل أول خارج. الكومة: تخزن أنواع مرجعية، مجموعات بيانات ديناميكية غير منظمة مراجعها تعيش في المكدس.', explain_ar:'Stack زي صحون مرصوصة، آخر واحد تحطه أول واحد تشيله. Heap زي غرفة فوضوية. المؤشرات في Stack تشير لبيانات في Heap.', explain_en:'Stack = LIFO, value types, fast. Heap = reference types, dynamic, references in Stack.', important:['Stack LIFO ⭐','Stack value types','Heap reference types','Pointers in Stack point to Heap'], notes:'' },
  { n:8, title_en:'The Language of the Machine: Essential Assembly', title_ar:'لغة الآلة: أساسيات التجميع', en:'Data Movement: MOV Move value to register/address, PUSH Push data to Stack top, POP Remove data from Stack top. Control Flow: CALL Execute function, JMP Unconditional jump to function, JNZ Jump if Zero Flag (ZF)=0, RET Return to address at Stack top. Arithmetic & Logic: ADD/SUB Addition/Subtraction, MUL/DIV Multiplication/Division, INC/DEC Increment/Decrement by 1, TEST Logical AND operation.', ar:'نقل البيانات: MOV انقل قيمة، PUSH ادفع للمكدس، POP اسحب من المكدس. تدفق تحكم: CALL ناد دالة، JMP قفز غير مشروط، JNZ قفز إذا علم الصفر=0، RET ارجع لعنوان في قمة المكدس. حساب ومنطق: ADD/SUB جمع/طرح، MUL/DIV ضرب/قسمة، INC/DEC زيادة/نقصان 1، TEST عملية AND منطقية.', explain_ar:'10 تعليمات تحفظها: MOV PUSH POP CALL JMP JNZ RET ADD SUB TEST. MOV الأكثر استخداماً.', explain_en:'Essential assembly instructions list. MOV, PUSH/POP, CALL/JMP/JNZ/RET, ADD/SUB, TEST.', important:['MOV most common','PUSH/POP Stack','JNZ checks ZF','CALL executes function'], notes:'سؤال: ماذا تفعل MOV EAX, 5؟ تحط 5 في EAX.' },
  { n:9, title_en:'Phase 1: Static Information Gathering', title_ar:'المرحلة 1: جمع معلومات ثابتة', en:'CFF Explorer: Peering into PE files. Analyzes 32/64-bit status and exposes Import Directory to reveal which Windows APIs the app calls. IMPORT_DIRECTORY CreateFile ReadFile MessageBox APIs. Detect It Easy (DIE): Hunting for Packers. Analyzes entropy to detect packing algorithms (e.g., UPX) and extracts strings for malicious indicators. Chart Entropy vs File Offset, spike = PACKED SECTION (High Entropy). HxD (Hex Editor): Viewing raw data. Edits hexadecimal/ASCII directly and verifies Magic Numbers (e.g., 4D 5A for MZ/PE files). Hex dump: 4D 5A 90 00 = MZ....', ar:'CFF Explorer: يفحص PE يكشف 32/64 واستيرادات. DIE: يصطاد الضواغط بتحليل الإنتروبيا (العشوائية) قمة عالية = قسم مضغوط، ويستخرج نصوص. HxD: محرر سداسي عشري يحرر hex و ASCII ويتحقق من أرقام سحرية مثل 4D 5A لـ MZ/PE. القمة في الرسم البياني تعني ضغط عالي.', explain_ar:'الإنتروبيا العالية = بيانات مضغوطة/مشفرة عشوائية. MZ 4D 5A أول بايتين في أي EXE.', explain_en:'Three tools: CFF for PE, DIE for entropy packer detection, HxD for hex magic numbers.', important:['CFF Explorer = PE + Imports','DIE = entropy high = packed ⭐','HxD = hex edit, MZ = 4D 5A ⭐'], notes:'Entropy >7.5 عادة مضغوط.' },
  { n:10, title_en:'Phase 2: Disassembly & Decompilation', title_ar:'المرحلة 2: التفكيك وفك التجميع', en:'IDA Pro (The Heavy Lifter): Generates comprehensive assembly control flow graphs. Loc_A: MOV EAX, [EBP-4] CMP EAX,0 JNZ loc_B jump_if_true JMP loc_D loc_C etc. Features F5 approximate decompilation to C-like pseudocode. Supports advanced scripting via IDAPython. dnSpy (The .NET Specialist): Dedicated tool for .NET framework applications. Generates highly accurate, clean C# decompiled source code. ProjectName (C#) References Properties Program.cs Main(string[]) MainForm.cs InitializeComponent() Button1_Click(...). Allows direct debugging and manipulation.', ar:'IDA Pro: يولد رسوم تدفق تحكم تجميعي شاملة، ميزة F5 تفك لـ C شبه كود تقريبي، يدعم سكربت IDAPython. dnSpy: متخصص .NET، يولد كود C# نظيف دقيق جداً، شجرة مشروع: مراجع خصائص Program.cs Main... يسمح تنقيح وتعديل مباشر.', explain_ar:'IDA للـ C/C++، dnSpy للـ .NET. F5 في IDA يحول Assembly ل C وهمي.', explain_en:'IDA = heavy lifter for native, dnSpy = .NET specialist pure C#.', important:['IDA F5 pseudocode','IDA graph view','dnSpy for .NET only ⭐'], notes:'لو الملف .NET استخدم dnSpy أفضل.' },
  { n:11, title_en:'The Linux Ecosystem: Command Line Reconnaissance', title_ar:'نظام لينكس: استطلاع سطر الأوامر', en:'> file target_bin Determines file type and format based on magic numbers. > strings target_bin Extracts all readable, unencrypted ASCII/Unicode text from binary. > hexdump -C target_bin (or xxd) Displays raw binary content in hexadecimal grid. > strace ./target_bin Traces OS system calls during runtime to monitor network and file actions. > ltrace ./target_bin Traces application library calls dynamically during execution.', ar:'file يحدد نوع الملف عبر أرقام سحرية. strings يستخرج نصوص مقروءة غير مشفرة ASCII/Unicode. hexdump -C أو xxd يعرض محتوى ثنائي خام في جدول سداسي. strace يتتبع استدعاءات نظام التشغيل أثناء التشغيل لمراقبة شبكة وملفات. ltrace يتتبع استدعاءات مكتبات التطبيق ديناميكياً.', explain_ar:'في لينكس 5 أوامر تغنيك عن أدوات ويندوز: file لمعرفة النوع، strings للنصوص، hexdump للـ hex، strace لتتبع syscalls (ماذا يفعل بالشبكة والملفات)، ltrace لتتبع دوال المكتبات. هذه أدوات أساسية في CTF والتحليل.', explain_en:'Linux static+dynamic CLI toolkit: file, strings, hexdump/xxd, strace (syscalls), ltrace (library calls).', important:['file magic numbers','strings ASCII/Unicode','hexdump -C = raw hex','strace traces syscalls ⭐','ltrace traces library calls ⭐'], notes:'احفظ الأوامر الخمسة كاملة مع وظيفة كل واحد.' },
  { n:12, title_en:"The Reverse Engineer's Mandate", title_ar:'مهمة المهندس العكسي - 3 مبادئ', en:'1. Master the Architecture: You cannot reverse what you do not understand. True analysis requires deep fluency in OS APIs, Process structures, and CPU registers. 2. Manipulate the Flow: Whether bypassing DRM license or defusing ransomware, objective is always same—mapping and controlling execution flow via memory and status flags. 3. Wield the Right Tool: Static analysis builds the map; dynamic debugging navigates terrain. Master effortlessly pivots between GUIs, decompilers, and CLI.', ar:'1- أتقن المعمارية: لا يمكنك عكس ما لا تفهمه. تحليل حقيقي يتطلب طلاقة عميقة في واجهات نظام التشغيل وهياكل البروسس وسجلات CPU. 2- تلاعب بالتدفق: سواء تجاوز ترخيص DRM أو تفكيك رانسوموير، الهدف دائماً واحد - رسم والتحكم بتدفق التنفيذ عبر الذاكرة وأعلام الحالة. 3- استخدم الأداة الصحيحة: التحليل الثابت يبني الخريطة، التنقيح الديناميكي يجوب التضاريس. المحترف يتنقل بسهولة بين واجهات ومفككات وسطر أوامر.', explain_ar:'3 مبادئ ذهبية: افهم المعمارية أولاً، بعدين تعلم تتحكم بالتدفق (تغيير مسار JNZ)، أخيراً اختر الأداة المناسبة (ثابت أم ديناميكي، ويندوز أم لينكس).', explain_en:'Three mandates: Master arch, manipulate flow (flags/memory), wield right tool (static vs dynamic, GUI vs CLI).', important:['Master Architecture first','Manipulate Flow via flags/memory','Wield Right Tool static=map dynamic=terrain'], notes:'سؤال فلسفي: ما هي 3 مهام المهندس العكسي؟' },
  { n:13, title_en:"Synthesis: The Reverse Engineer's Arsenal", title_ar:'الترسانة: مصفوفة الأدوات', en:'Matrix: Static Analysis up, Dynamic down, Windows Focus left, Linux Focus right. Center: IDA Pro/dnSpy (Windows) and Ghidra/Radare2 (Linux). Windows Static: CFF Explorer, Detect It Easy (DIE), HxD. Linux Static: file, strings, hexdump. Windows Dynamic: x64dbg. Linux Dynamic: strace, ltrace, GDB.', ar:'مصفوفة: تحليل ثابت فوق، ديناميكي تحت، تركيز ويندوز يسار، لينكس يمين. الوسط: IDA Pro/dnSpy لويندوز و Ghidra/Radare2 لينكس. ويندوز ثابت: CFF و DIE و HxD. لينكس ثابت: file strings hexdump. ويندوز ديناميكي: x64dbg. لينكس ديناميكي: strace ltrace GDB.', explain_ar:'خريطة الأدوات كاملة: إذا الملف ويندوز وثابت استخدم CFF/DIE/HxD/IDA. إذا لينكس وثابت file/strings/hexdump/Ghidra. ديناميكي ويندوز x64dbg، لينكس GDB/strace/ltrace. هذا الجدول يلخص كل أدوات الكورس!', explain_en:'Arsenal 2-axis matrix organizes all tools by static/dynamic and Windows/Linux.', important:['Matrix 4 quadrants ⭐','IDA/dnSpy Windows center','Ghidra/r2 Linux center','CFF/DIE/HxD Windows static','x64dbg Windows dynamic','GDB/strace/ltrace Linux dynamic'], notes:'احفظ المصفوفة، سؤال يجيب أدوات لكل حالة.' },
  { n:14, title_en:'Phase 3: Dynamic Debugging & Execution Control', title_ar:'المرحلة 3: التنقيح الديناميكي والتحكم بالتنفيذ', en:'1 Set Breakpoint (F2): Mark specific memory address (e.g., license verification check) to pause execution right before critical moment. 0040105A LICENSE CHECK X. 2 Step Through (F8/F7): Press F8 to execute line-by-line, watching CPU registers and memory dump update real-time. MOV EAX, [EBP-4] CMP EAX,0 JNZ loc_B MOV EAX,... EAX 00000000 EIP 0040105F. 3 Modify the Flag: Change Zero Flag ZF from 0 to 1 in register panel. Flipping this flag forces JNZ (Jump Not Zero) to take opposite path, bypassing block. ZF 0->1 JNZ: ZF=0 Take Jump LICENSE FAILED X, ZF=1 Bypass ACCESS GRANTED check.', ar:'1- ضع نقطة توقف F2: حدد عنوان ذاكرة محدد (مثلاً فحص ترخيص) لإيقاف التنفيذ قبله مباشرة. 2- خطوة بخطوة F8/F7: نفذ سطر سطر وراقب السجلات والذاكرة تتحدث لحظياً. 3- عدل العلم: غير علم الصفر ZF من 0 إلى 1. قلب هذا العلم يجبر JNZ على سلوك مسار معاكس لتجاوز الحجز. ZF=0 يقفز فشل ترخيص، ZF=1 تجاوز وصول ممنوح.', explain_ar:'طريقة كسر البرامج: تحط breakpoint عند فحص الترخيص، تمشي F8 حتى CMP، تغير ZF من 0 لـ 1، فبدل ما يقفز لفشل يروح لنجاح! هذه هي الهندسة العكسية العملية لتجاوز DRM.', explain_en:'3-step bypass: F2 breakpoint, F8 step, flip ZF 0->1 to invert JNZ from LICENSE FAILED to ACCESS GRANTED.', important:['F2 Set Breakpoint ⭐','F8 Step line-by-line','ZF flip 0->1 bypass JNZ ⭐','ACCESS GRANTED vs LICENSE FAILED'], notes:'مهم جداً: كيف تتجاوز فحص ترخيص؟ بقلب ZF.' },
  { n:15, title_en:'Advanced Linux Tooling Frameworks', title_ar:'أطر أدوات لينكس المتقدمة', en:'Ghidra: NSA Open-Source Powerhouse. Features GUI, comprehensive static disassembly, highly capable decompiling, and advanced scripting capabilities. Radare2 (r2): Terminal-Based Alternative. Lightning-fast, command-driven disassembler and debugger, favored for keyboard-only efficiency without GUI. GDB: Classic Debugger. Standard Linux command-line debugger for dynamic execution. Commands: disas, br, r', ar:'Ghidra: قوة مفتوحة المصدر من NSA، واجهة رسومية، تفكيك ثابت شامل، فك تجميع قوي، سكربت متقدم. Radare2 r2: بديل طرفية، سريع صاعق، مدفوع بالأوامر مفكك ومنقح، مفضل للكفاءة بلوحة مفاتيح فقط بدون واجهة. GDB: منقح كلاسيكي، معيار لينكس سطر أوامر للتنفيذ الديناميكي، أوامر disas br r.', explain_ar:'Ghidra مجاني من NSA قوي جداً بديل IDA. Radare2 للمحترفين يحبون الطرفية. GDB أقدم منقح لينكس. كلهم يغطون لينكس مثل IDA لويندوز.', explain_en:'Ghidra = NSA open-source GUI, r2 = terminal fast, GDB = classic Linux debugger.', important:['Ghidra = NSA open-source ⭐','Radare2 = terminal fast','GDB commands disas br r'], notes:'قارن بين Ghidra و IDA.' }
 ]
},
{
 id: 'disassembler_blueprint',
 folder: 'The_Disassembler_Blueprint',
 title_en: 'The Disassembler Blueprint - CPU & Registers Deep',
 title_ar: 'مخطط المفكك - المعالج والسجلات بعمق',
 desc_en: 'Blueprints of x86, registers, Intel vs AT&T syntax, stack, calling conventions, control flow, x64 evolution and virtual memory.',
 desc_ar: 'مخططات معمارية x86 والسجلات وصياغات Intel و AT&T والمكدس والاستدعاء والتحكم وx64 والذاكرة الافتراضية.',
 count: 15,
 slides: [
  { n:1, title_en:'The Reverse Engineers Blueprint', title_ar:'مخطط المهندس العكسي', en:'Decoding execution environment, processor architecture, control flow of x86 and x64. Layers: Unit processors, Control Flow mediators, Circuits, Wafer, Silicon Layer. 1 Processor Landscape 2 Verbs & Memory Structures 3 Translating Control Flow', ar:'فك بيئة التنفيذ ومعمارية المعالج وتدفق التحكم x86 x64. الطبقات معالجات وحدة وسطاء دوائر رقاقة سيليكون 3 محاور المعالج أفعال وذاكرة ترجمة تدفق', explain_ar:'خريطة الكورس الكبيرة من السيليكون حتى الكود', explain_en:'Blueprint overview', important:['3 pillars Processor Verbs Memory Control Flow','Silicon to Control Flow'], notes:'' },
  { n:2, title_en:'The Syntax Rosetta Stone Intel vs AT&T', title_ar:'حجر رشيد Intel مقابل AT&T', en:'Intel Syntax mov ecx [eax] AT&T movl (%eax) %ecx Prefixes AT&T % registers $ immediates Width movl long movb byte Operand Order Intel Destination Source AT&T Source Destination', ar:'Intel mov ecx [eax] AT&T movl (%eax) %ecx بادئات % للسجلات $ للقيم عرض movl طويل movb بايت ترتيب Intel وجهة مصدر AT&T مصدر وجهة', explain_ar:'IDA وويندوز Intel GDB ولينكس AT&T الفرق % $ و l b w والترتيب معكوس', explain_en:'Intel vs AT&T prefixes width order', important:['Intel dest src vs AT&T src dest ⭐','AT&T % $','IDA=Intel GDB=AT&T'], notes:'' },
  { n:3, title_en:'Architecture Landscape Privilege Separation', title_ar:'مشهد المعمارية وفصل الامتياز', en:'Ring3 User CPL3 Lowest Restricted Where apps run Ring1&2 Rarely used Ring0 Kernel CPL0 Highest Where OS executes Real Mode 16-bit power-on Protected Mode 32-bit virtual memory CS encodes CPL', ar:'حلقة3 مستخدم CPL3 أدنى مقيد حيث التطبيقات حلقة1 و2 نادر حلقة0 نواة CPL0 أعلى حيث نظام تشغيل واقعي 16 بت حماية 32 بت CS يشفر CPL', explain_ar:'ويندوز يستخدم حلقتين 0 و3 CS يحمل CPL', explain_en:'Rings', important:['Ring0 highest','Ring3 lowest','Rings1&2 rarely','CS encodes CPL'], notes:'' },
  { n:4, title_en:'Brain of Machine x86 Register Set', title_ar:'عقل الآلة مجموعة سجلات x86', en:'EAX 32-bit contains AX 16-bit AH High 8-bit AL Low 8-bit GPRs EAX EBX ECX Loop Counter EDX EDI Dest ESI Source EBP Base ESP Stack EIP Instruction Pointer EFLAGS DR0-DR7 breakpoints CR0 CR3', ar:'EAX 32 يحوي AX 16 يحوي AH AL سجلات عامة ECX عداد ESI مصدر EDI هدف EBP قاعدة ESP مكدس EIP مؤشر EFLAGS CR0 CR3 DR', explain_ar:'EAX يتقسم AX AH AL ECX عداد ESI مصدر EDI هدف', explain_en:'Registers', important:['EAX=AX=AH+AL','ECX Loop','ESI Source EDI Dest'], notes:'' },
  { n:5, title_en:'Verbs of Machine Data Movement Addressing', title_ar:'أفعال الآلة نقل وعنونة', en:'[Base + Index * Scale] mov esi [_KdLogBuffer + esi*4] Base Start Array Index Scale Size Direct Access inc dword ptr [eax] LEA calculates address not reads MOVSB uses ESI EDI REP', ar:'[قاعدة+فهرس*مقياس] mov esi قاعدة بداية مصفوفة فهرس مقياس وصول مباشر inc [eax] LEA يحسب بدون قراءة MOVSB ESI EDI REP', explain_ar:'معادلة العنونة الأشهر LEA خدعة حساب بدون قراءة', explain_en:'Addressing', important:['[Base+Index*Scale]','LEA calculates not reads'], notes:'' },
  { n:6, title_en:'Anatomy of Function Call', title_ar:'تشريح استدعاء دالة', en:'Pseudo C sum=addme(x,y) Prologue push ebp mov ebp esp Body [ebp+8] params [ebp-4] locals Epilogue mov esp ebp pop ebp retn CALL pushes ret RET pops to EIP EBP stable anchor', ar:'شبه C sum=addme Prologue push ebp mov ebp esp Body [ebp+8] معاملات [ebp-4] محلية Epilogue mov esp ebp pop ebp retn CALL PUSH RET POP', explain_ar:'كل دالة 3 أجزاء مقدمة جسم خاتمة', explain_en:'Function call', important:['Prologue push ebp mov ebp esp','[ebp+8] params','RET pops to EIP'], notes:'' },
  { n:7, title_en:'Calling Conventions', title_ar:'اتفاقيات الاستدعاء', en:'CDECL Pushed right-to-left Caller cleans EAX STDCALL Pushed right-to-left Callee cleans EAX FASTCALL First two ECX EDX rest stack Callee cleans ABI mismatch corrupts stack Win32 STDCALL Non-Volatile EBP ESP EBX ESI EDI', ar:'CDECL دفع يمين يسار المنادي ينظف STDCALL دفع يمين يسار المنادى ينظف FASTCALL أول اثنين ECX EDX باقي مكدس المنادى ينظف عدم تطابق يفسد مكدس Win32 STDCALL غير متطايرة EBP ESP EBX ESI EDI', explain_ar:'3 اتفاقيات CDECL المنادي STDCALL المنادى FASTCALL ECX EDX', explain_en:'Conventions', important:['CDECL Caller cleans','STDCALL Callee cleans Win32','FASTCALL ECX EDX'], notes:'' },
  { n:8, title_en:'Stack Operations', title_ar:'عمليات المكدس', en:'Initial 0xb20000 PREV ESP 0xb1fffc EMPTY PUSH DEC ESP 4 then write POP read then INC ESP 4 LIFO grows downwards', ar:'ابتدائي 0xb20000 سابق ESP 0xb1fffc فارغ PUSH ينقص ESP 4 ثم يكتب POP يقرأ ثم يزيد ESP 4 LIFO ينمو للأسفل', explain_ar:'المكدس ينمو للأسفل PUSH ESP-4 POP ESP+4', explain_en:'Stack LIFO grows downwards', important:['Stack grows downwards','PUSH DEC ESP 4','POP INC ESP 4'], notes:'' },
  { n:9, title_en:'Control Flow EFLAGS', title_ar:'تدفق التحكم EFLAGS', en:'CMP TEST updates EFLAGS ZF SF CF OF triggers Jcc ZF Zero SF Sign CF Carry OF Overflow CMP subtracts TEST AND test edx edx jz if edx==0 JA JB unsigned Above Below JG JL signed Greater Less', ar:'CMP TEST تحدث EFLAGS ZF SF CF OF تطلق Jcc ZF صفر SF إشارة CF حمل OF طفح CMP تطرح TEST AND test edx edx jz إذا edx==0 JA JB غير موقع فوق تحت JG JL موقع أكبر أصغر', explain_ar:'test edx edx + jz = if edx==0 أشهر نمط', explain_en:'EFLAGS', important:['CMP subtracts TEST AND','test edx edx + jz','JA JB unsigned','JG JL signed'], notes:'' },
  { n:10, title_en:'Strength Reduction', title_ar:'تقليل القوة', en:'Slow DIV High Cost Fast SHR Low Cost 01100100 100 SHR>>1 00110010 50 SHR Div by 2 100>>1 SHL Mul by 2 100<<1 MUL EAX->EDX:EAX', ar:'بطيء DIV عالي سريع SHR منخفض 100 SHR 50 SHR قسمة 2 100>>1 SHL ضرب 2 MUL EAX->EDX EAX', explain_ar:'المترجم يستخدم SHR للقسمة على 2 أسرع', explain_en:'Optimization DIV vs SHR', important:['SHR Div by 2 fast','SHL Mul by 2','MUL EAX EDX:EAX'], notes:'' },
  { n:11, title_en:'Switch Jump Tables', title_ar:'Switch جداول قفز', en:'EDI 4 jmp [off_...+edi*4] Jump Table 0 loc_... Problem 10 if else waste Solution array addresses Execution CPU uses case*4', ar:'EDI 4 jmp جدول قفز مشكلة 10 if else هدر حل مصفوفة عناوين تنفيذ المعالج حالة*4', explain_ar:'Switch بجدول قفز بدل if متتالية', explain_en:'Switch = Jump Table', important:['Jump Table','jmp [table+edi*4]'], notes:'' },
  { n:12, title_en:'Blueprint Applied Real Malware', title_ar:'تطبيق Blueprint برمجية حقيقية', en:'DllMain push ebp mov ebp esp sub esp 138h PROCESSENTRY32 explorer.exe search while loop sidt IDT evasion VM detection CreateToolhelp32Snapshot', ar:'DllMain حجز PROCESSENTRY32 بحث explorer حلقة while sidt كشف VM CreateToolhelp', explain_ar:'مثال حقيقي يبحث explorer.exe ويكشف VM بـ sidt', explain_en:'Real malware example', important:['PROCESSENTRY32','explorer.exe loop','sidt VM evasion'], notes:'' },
  { n:13, title_en:'x86 vs x64', title_ar:'x86 مقابل x64', en:'x86 8 GPRs EAX 8 vs x64 18 GPRs RAX R8-R15 x86 stack STDCALL CDECL vs x64 register RCX RDX R8 R9 RBP general RSP RIP-relative [rip] PIC Canonical 48-bit', ar:'x86 8 سجلات EAX vs x64 18 RAX R8-R15 x86 مكدس vs x64 سجلات RCX RDX R8 R9 RBP عام RSP RIP نسبي [rip] قانوني 48 بت', explain_ar:'x64 سجلات أكثر وبراميترات RCX RDX R8 R9 RIP نسبي', explain_en:'x86 vs x64', important:['x64 18 GPRs','Register RCX RDX R8 R9','RIP-relative PIC'], notes:'' },
  { n:14, title_en:'Virtual Address Translation', title_ar:'ترجمة عنوان افتراضي', en:'Virtual 0xBF80EE6B 2-bit 10 9-bit 1FC 9-bit E 12-bit E6B CR3->PDPT 10 PD 1FC PT E offset E6B MMU transparent CR3 per process isolation', ar:'افتراضي 0xBF80EE6B 2بت10 9بت1FC 9بتE 12بتE6B CR3 PDPT PD PT offset MMU شفاف CR3 لكل بروسس عزل', explain_ar:'PDPT PD PT offset CR3 لكل بروسس', explain_en:'Virtual translation', important:['2-9-9-12 split','CR3 PDPT PD PT offset','CR3 isolation'], notes:'' },
  { n:15, title_en:'Loops For While Illusion', title_ar:'حلقات وهم For While', en:'xor esi esi counter 0 call printf inc esi cmp esi 0Ah 10 jl back Loops = Jcc+JMP if else goto LOOP dec ECX until 0', ar:'xor esi esi عداد 0 printf inc esi cmp 10 jl رجوع حلقات = Jcc+JMP if goto LOOP تنقص ECX حتى صفر', explain_ar:'في التجميع مافي for فقط cmp jl', explain_en:'Loops Jcc+JMP', important:['Loops Jcc+JMP','xor esi 0','jl back-edge'], notes:'' }
 ]
},,

{
 id: 'ring0',
 folder: 'Descent_into_Ring_0',
 title_en: 'Descent into Ring 0 - Kernel vs User',
 title_ar: 'الهبوط إلى الحلقة صفر - النواة مقابل المستخدم',
 desc_en: 'Understanding Ring 3 vs Ring 0, Windows API to Native API, syscalls.',
 desc_ar: 'فهم الحلقة 3 مقابل 0، من Windows API إلى Native API واستدعاءات النظام.',
 count: 15,
 slides: [
  { n:1, title_en:'Descent into Ring 0', title_ar:'الهبوط للحلقة صفر', en:'Intro gateway', ar:'بوابة', explain_ar:'', explain_en:'', important:[], notes:'' },
  { n:2, title_en:'Ring 3 vs Ring 0', title_ar:'الحلقة 3 مقابل 0', en:'Ring3 User Mode: Application crashes contained. No direct hardware access. Isolated virtual address per process. Ring0 Kernel Mode: One shared virtual address space for all drivers and OS. Unrestricted hardware access. A crash here brings down entire system (BSOD).', ar:'حلقة 3: انهيار التطبيق محصور، لا وصول مباشر للعتاد، ذاكرة افتراضية معزولة لكل بروسس. حلقة 0: مساحة عنوان افتراضية مشتركة لكل التعريفات والنظام، وصول غير مقيد للعتاد، الانهيار هنا يوقع النظام كله شاشة زرقاء.', explain_ar:'الفرق الجوهري: Ring3 محمي، Ring0 خطير. فيروس Ring0 = روتكيت يتحكم بالنظام كله.', explain_en:'Ring3 isolated, Ring0 shared + hardware direct + BSOD risk.', important:['Ring3 isolated crash contained','Ring0 shared crash = BSOD ⭐','Ring0 unrestricted hardware'], notes:'سؤال مضمون.' },
  { n:3, title_en:'The API 00101: Abstraction by Design', title_ar:'واجهة البرمجة بالتصميم', en:'Application calls ReadFile (documented stable backward-compatible). Drops to NtReadFile / ZwReadFile inside ntdll (true undocumented gateway, Nt and Zw stubs). Actual implementation in ntoskrnl.exe kernel. Diagram layers.', ar:'التطبيق ينادي ReadFile (موثقة مستقرة). تنزل لـ NtReadFile في ntdll.dll (بوابة حقيقية غير موثقة). التنفيذ الفعلي في ntoskrnl.exe.', explain_ar:'قراءة ملف تمر بثلاث طبقات: Win32 -> Native (Nt) -> Kernel. المهاجم يستطيع القفز مباشرة لـ Native لإخفاء.', explain_en:'Layered: Win32 API -> Native API (Nt/Zw in ntdll) -> Kernel (ntoskrnl).', important:['ReadFile -> NtReadFile','Nt/Zw in ntdll = gateway','ntoskrnl = actual impl'], notes:'' },
  { n:4, title_en:'Win32 to Native Translation', title_ar:'ترجمة Win32 إلى Native', en:'Mapping: CreateFile -> NtCreateFile Requires parameter translation from Win32 to NT path formats. CloseHandle -> NtClose Direct wrapper. CreateProcess -> NtCreateUserProcess Complex initial thread creation. VirtualAlloc -> NtAllocateVirtualMemory Direct. RegOpenKey -> NtOpenKey Direct. Diagram.', ar:'جدول الترجمة: CreateFile -> NtCreateFile مع ترجمة مسارات، CloseHandle -> NtClose مباشر، CreateProcess -> NtCreateUserProcess معقد، VirtualAlloc -> NtAllocateVirtualMemory، RegOpenKey -> NtOpenKey.', explain_ar:'كل دالة Win32 لها مقابل Native. الترجمة قد تتطلب تحويل صياغة المسارات مثلا \\??\\C:\\.', explain_en:'Win32 to Native mapping table.', important:['CreateFile -> NtCreateFile needs translation','NtCreateUserProcess complex'], notes:'' },
  { n:5, title_en:'Depth Gauge: Windows vs POSIX', title_ar:'مقياس العمق: ويندوز مقابل لينكس', en:'WINDOWS vs POSIX/LINUX: Documentation Undocumented Native API (hidden behind Win32) vs Fully documented standard interface. Stability System Call Numbers change across OS versions vs strictly stable per architecture. Object Model Handle-based (rich metadata, security descriptors) vs File Descriptor integers. Error Reporting 32-bit NTSTATUS codes vs errno integer values. Philosophy Optimize kernel internals freely vs Provide stable direct interface for user apps.', ar:'ويندوز: Native غير موثق، أرقام الاستدعاء تتغير بين إصدارات، نموذج كائنات Handle غني، أخطاء NTSTATUS 32بت، فلسفة حرية تحسين النواة. لينكس: موثق بالكامل، أرقام ثابتة، واصفات ملفات أرقام، errno، فلسفة واجهة مستقرة مباشرة.', explain_ar:'ليش Native في ويندوز غير موثق؟ مايكروسوفت تريد حرية تغيير الأرقام دون كسر توافقية تطبيقات Win32.', explain_en:'Key difference: Windows syscall numbers unstable, Linux stable. Windows handle-based, Linux fd-based.', important:['Windows syscall numbers change ⭐','Linux syscall stable','NTSTATUS vs errno','Handle vs FD'], notes:'سؤال مقارنة مضمون.' },
  { n:6, title_en:'Loading the System Service Number', title_ar:'تحميل رقم الخدمة النظامية SSN', en:'Assembly mov eax, SSN (System Service Number) into EAX. This acts as ID for which kernel service to call. x64 syscall: RCX, RDX, R8, R9 first params, R10 temp for..., syscall instruction. x86 using int 0x2e or sysenter.', ar:'تحميل رقم الخدمة SSN في EAX. هذا معرف أي خدمة نواة تنادى. في x64: RCX RDX R8 R9 للبرامترات، syscal instruction. في x86: int 2E أو sysenter.', explain_ar:'SSN هو الرقم الذي يحدد الدالة في جدول SSDT. كل إصدار ويندوز أرقامه مختلفة!', explain_en:'SSN in EAX identifies kernel service. Changes per Windows version -> evasion trick.', important:['SSN in EAX ⭐','x64 uses syscall RCX RDX R8 R9','SSN changes per OS version'], notes:'' }
 ]
},
{
 id: 'packed',
 folder: 'Packed-Malware-Anatomy',
 title_en: 'Packed Malware Anatomy',
 title_ar: 'تشريح البرمجيات الخبيثة المغلفة',
 desc_en: 'Understanding packers, stubs, delivery optimization, evasion.',
 desc_ar: 'فهم الضواغط والغلاف وتحسين التوصيل والتهرب.',
 count: 13,
 slides: [
  { n:1, title_en:'Packed Malware Confidential', title_ar:'برمجية مغلفة سري', en:'Hex dump 4D 5A 90... Section Table TLS Callback DEFUSCATED PAYLOAD ENCRYPTION KEY (XOR/AES) DECRYPTION ROUTINE ANTI-DEBUGGING TRAPS OBFUSCATION LAYERS PROJECT: MALWARE ANALYSIS SERIES', ar:'صورة hex لـ PE مع جدول أقسام ورد اتصال TLS حمولة مشوشة مفتاح تشفير فك تشفير مصائد ضد التنقيح طبقات تشويش', explain_ar:'تشريح الملف المغلف: فيه حمولة مشفرة + مفتاح + روتين فك + مصائد + تشويش.', explain_en:'Packed file layers diagram.', important:['Obfuscated payload','Key + decrypt routine','Anti-debugging traps'], notes:'' },
  { n:2, title_en:'Assembly Required on Victim\'s Machine', title_ar:'التجميع المطلوب على جهاز الضحية', en:'Packed malware does not look like its true form or perform its intended function during transit. Just like flat-pack furniture, it arrives in pieces. It requires specific instructions (the stub) to assemble payload into functioning threat directly on target host. UNPACKED Functioning Threat vs PACKED Obfuscated/Encoded Form Assembly on Victim Host', ar:'البرمجية المغلفة لا تبدو على شكلها الحقيقي أثناء النقل. مثل أثاث ايكيا يصل مفكك ويحتاج تعليمات (الغلاف) لتجميعه على جهاز الضحية ليصبح تهديد فعال.', explain_ar:'مثل ايكيا: الشحنة صغيرة ومشفرة، التعليمات هي stub تفكها عند الضحية. هذا يتهرب من الشبكة.', explain_en:'Flat-pack analogy: arrives in pieces, assembled on host via stub.', important:['Packed != true form in transit','Stub assembles on host ⭐','Flat-pack analogy'], notes:'' },
  { n:3, title_en:'Why Pack? Motivations', title_ar:'لماذا التغليف؟ الدوافع', en:'SANDBOX PACKED_HASH MALWARE ENVIRONMENT ORIGANAL_HASH 0xABC123 PACKED_HASH 0xDEF456 UNPACKED PAYLOAD SIZE 10MB PACKED SIZE 2MB Evade Signatures: Packing changes file hash. If new hash absent from EDR/Antivirus library, malware bypasses static detection. Disrupt Sandboxes: Advanced packers utilize environment checks to prevent stub from decompressing payload inside automated analysis. Optimize Delivery: Like standard file compression, packing shrinks overall file size, making initial payload easier to deliver across networks.', ar:'3 دوافع: تهرب توقيعات: التغليف يغير الهاش فيتجاوز انتي فيروس. تعطيل ساندبوكس: فحوص بيئة تمنع فك الضغط داخل تحليل آلي. تحسين توصيل: تصغير الحجم يسهل النقل عبر الشبكة. مثال حجم 10MB → 2MB.', explain_ar:'الدافع الرئيسي ليس التصغير بل التهرب! لكن التصغير ميزة إضافية. فحص البيئة = يتحقق هل هو ساندبوكس؟ إذا نعم لا يفك الضغط.', explain_en:'Three motivations: evade signatures (hash change), disrupt sandboxes (env checks), optimize delivery (size).', important:['Evade Signatures via hash change ⭐','Anti-sandbox env checks','Shrink size for delivery'], notes:'سؤال: لماذا يغلف المهاجم؟ الجواب ثلاثي.' },
  { n:4, title_en:'The Three Pillars of Packing Architecture', title_ar:'الأركان الثلاثة لمعمارية التغليف', en:'1. The Packer: The program used by the author to compress/encrypt the Threat. This tool never leaves the author, never delivered to victim. 2. The Stub (Wrapper): A small portion code attached to the executable. It contains the instructions victim host how to unpack itself. It cannot be packed itself. 3. The Packed Executable: The compressed/encrypted payload containing malicious functionality unpacked.', ar:'1- الضاغط: برنامج يستخدمه المهاجم ليضغط/يشفر التهديد، لا يغادر المهاجم ولا يرسل للضحية. 2- الغلاف (اللب): جزء صغير مرفق بالملف فيه تعليمات كيف يفك نفسه على جهاز الضحية، نفسه غير مضغوط. 3- الملف المضغوط: الحمولة المضغوطة/المشفرة التي عند فكها تصبح خبيثة.', explain_ar:'تفرقة مهمة: Packer = أداة عند المهاجم، Stub = كود صغير داخل الملف يفك، Packed EXE = النتيجة التي ترسل.', explain_en:'Three pillars distinct roles.', important:['Packer stays with author','Stub unpacks, not packed itself','Packed EXE = delivered'], notes:'' },
  { n:5, title_en:'Anatomy xray vault...', title_ar:'تشريح الخزنة', en:'Further deep anatomy similar to static slides', ar:'', explain_ar:'', explain_en:'', important:[], notes:'' }
 ]
}
];

/* Expected Questions per module */
const EXPECTED = {
 static_triage: [
  { q_en:'What is the order of 5 phases of static investigation?', q_ar:'ما هو ترتيب مراحل التحقيق الخمسة للتحليل الثابت؟', a:'Broad Triage -> Surface Clues -> Roadblock -> Deep Dissection -> Synthesis', important:true },
  { q_en:'How to detect packed file via PE headers?', q_ar:'كيف تكشف الملف المضغوط عبر رأس PE؟', a:'Compare Virtual Size vs Raw Size. If Virtual >> Raw, especially Raw=0, then packed. Also UPX1 section, few strings, only LoadLibrary/GetProcAddress imports.', important:true },
  { q_en:'What is the most valuable string type?', q_ar:'ما أثمن نوع نصوص؟', a:'Error messages - reveals intent and dependencies.', important:true },
  { q_en:'Difference between ASCII and Unicode storage?', q_ar:'فرق ASCII و Unicode؟', a:'ASCII 1 byte/char + 00 terminator. Unicode 2 bytes/char (char + 00) + 00 00 terminator.', important:true },
  { q_en:'What does ...\\CurrentVersion\\Run indicate?', q_ar:'ماذا يعني مسار Run؟', a:'Persistence - malware launches at startup.', important:true },
  { q_en:'Tool to identify packer?', q_ar:'أداة تحديد الضاغط؟', a:'PEiD or DIE (Detect It Easy). Then upx -d for UPX.', important:false },
  { q_en:'What does SetWindowsHookEx indicate?', q_ar:'ماذا يشير SetWindowsHookEx؟', a:'Keylogger - captures keystrokes.', important:true },
  { q_en:'What are the 3 linking types visibility?', q_ar:'أنواع الربط ورؤيتها؟', a:'Static Very Low (blends), Runtime Low (LoadLibrary), Dynamic High (PE header lists).', important:true },
 ],
 decoding: [
  { q_en:'What is ground truth in reverse engineering?', q_ar:'ما هي الحقيقة المطلقة في الهندسة العكسية؟', a:'Assembly from disassembler, not decompiled C approximate.', important:true },
  { q_en:'Compiler vs Decompiler direction?', q_ar:'اتجاه المترجم مقابل فك الترجمة؟', a:'Compiler Source->Machine. Disassembler Machine->Assembly (accurate). Decompiler Assembly->Source (approx).', important:true },
  { q_en:'What is EIP and why critical?', q_ar:'ما هو EIP ولماذا حاسم؟', a:'Next Instruction Pointer. Critical for exploits - overwriting EIP hijacks execution.', important:true },
  { q_en:'Stack vs Heap LIFO?', q_ar:'المكدس مقابل الكومة LIFO؟', a:'Stack is LIFO, fast, value types. Heap is dynamic, reference types.', important:true },
  { q_en:'What are 5 theaters of RE?', q_ar:'5 ميادين الهندسة العكسية؟', a:'Malware Analysis, Vulnerability & Exploit Dev, Software Cracking, Mobile App Security, Firmware & IoT Security.', important:true },
  { q_en:'MZ magic number hex?', q_ar:'الرقم السحري MZ بالسداسي؟', a:'4D 5A', important:true },
 ],
 ring0: [
  { q_en:'Difference Ring3 vs Ring0 crash impact?', q_ar:'فرق انهيار حلقة 3 مقابل 0؟', a:'Ring3 crash contained to app. Ring0 crash brings down entire system BSOD.', important:true },
  { q_en:'API call flow for ReadFile?', q_ar:'تدفق استدعاء ReadFile؟', a:'Application ReadFile (Win32) -> NtReadFile in ntdll.dll (Native, undocumented gateway) -> implementation in ntoskrnl.exe (kernel).', important:true },
  { q_en:'Why Windows Native API undocumented?', q_ar:'لماذا Native API غير موثق في ويندوز؟', a:'To allow Microsoft to optimize kernel internals freely and change syscall numbers per version without breaking Win32 compatibility.', important:true },
  { q_en:'Windows vs Linux syscall stability?', q_ar:'استقرار أرقام الاستدعاء ويندوز مقابل لينكس؟', a:'Windows changes across versions. Linux stable per arch.', important:true },
  { q_en:'What is SSN and where loaded?', q_ar:'ما هو SSN وأين يحمل؟', a:'System Service Number, ID for kernel service, loaded into EAX register.', important:true },
  { q_en:'What does Ntdll direct import indicate?', q_ar:'ماذا يعني استيراد Ntdll مباشرة؟', a:'Author attempting hidden tasks normally not allowed for normal programs (e.g., process manipulation).', important:true },
 ],
 packed: [
  { q_en:'Three motivations for packing?', q_ar:'3 دوافع للتغليف؟', a:'Evade Signatures (hash change), Disrupt Sandboxes (env checks), Optimize Delivery (shrink size).', important:true },
  { q_en:'Three pillars of packing architecture?', q_ar:'3 أركان معمارية التغليف؟', a:'Packer (tool at author), Stub/Wrapper (small unpacker code at victim), Packed Executable (delivered payload).', important:true },
  { q_en:'Red flag imports for packed file?', q_ar:'علامة حمراء استيرادات للملف المضغوط؟', a:'Only LoadLibrary and GetProcAddress (and maybe VirtualAlloc).', important:true },
  { q_en:'Why flat-pack furniture analogy?', q_ar:'لماذا تشبيه أثاث ايكيا؟', a:'Arrives in pieces/obfuscated, needs stub instructions to assemble functioning threat on host.', important:false },
 ],
};

/* Quiz bank */
const QUIZZES = {
 static_triage: [
  { type:'mcq', q_en:'Which section is the ONLY executable section?', q_ar:'أي قسم هو الوحيد القابل للتنفيذ؟', opts:['.rdata','.text','.rsrc','.data'], ans:1, exp_en:'.text contains CPU instructions, only executable.', exp_ar:'.text يحوي تعليمات المعالج وهو الوحيد القابل للتنفيذ.' },
  { type:'tf', q_en:'Packed files typically have thousands of readable strings.', q_ar:'الملفات المضغوطة عادة فيها آلاف النصوص المقروءة.', ans:false, exp_en:'Legitimate have thousands, packed shows almost zero.', exp_ar:'الطبيعي فيه آلاف، المضغوط صفر تقريباً.' },
  { type:'mcq', q_en:'If .text Virtual Size A000 and Raw Data 0000, what means?', q_ar:'إذا Virtual A000 و Raw 0000 ماذا يعني؟', opts:['Normal file','Packed file','Corrupted file','64-bit file'], ans:1, exp_en:'Raw 0 with large Virtual = packed, allocates empty memory for unpacking.', exp_ar:'دليل قاطع على التغليف.' },
  { type:'mcq', q_en:'Which import suggests keylogger?', q_ar:'أي استيراد يشير لكي لوجر؟', opts:['CreateFile','SetWindowsHookEx','LoadLibrary','VirtualAlloc'], ans:1, exp_en:'SetWindowsHookEx captures keystrokes.', exp_ar:'يلتقط ضربات المفاتيح.' },
  { type:'tf', q_en:'Error messages are the most valuable string type.', q_ar:'رسائل الخطأ هي أثمن نوع نصوص.', ans:true, exp_en:'Reveals intent and dependencies.', exp_ar:'تكشف النية والاعتماديات.' },
  { type:'mcq', q_en:'Tool to scan file vs known packer signatures?', q_ar:'أداة تفحص الملف مقابل بصمات ضواغط معروفة؟', opts:['HxD','PEiD','Dependency Walker','Resource Hacker'], ans:1, exp_en:'PEiD scans vs database.', exp_ar:'PEiD يقارن بقاعدة بيانات.' },
  { type:'mcq', q_en:'Hash type example 32 hex chars?', q_ar:'نوع هاش مثال 32 حرف سداسي؟', opts:['SHA256','MD5','SHA1','CRC32'], ans:1, exp_en:'MD5 is 32 hex.', exp_ar:'MD5 طوله 32.' },
  { type:'tf', q_en:'...\\CurrentVersion\\Run registry indicates persistence.', q_ar:'مسار Run يعني ثبات عند الإقلاع.', ans:true, exp_en:'Yes launches at startup.', exp_ar:'يضمن تشغيل عند بدء النظام.' },
 ],
 decoding: [
  { type:'mcq', q_en:'Which is ground truth?', q_ar:'ما هي الحقيقة النهائية؟', opts:['Decompiled C#','Decompiled C from C++','Assembly from disassembler','Source code'], ans:2, exp_en:'Assembly provided by disassembler is ultimate truth.', exp_ar:'تجميع المفكك هو الحقيقة.' },
  { type:'mcq', q_en:'What does EAX hold?', q_ar:'ما الذي يحويه EAX؟', opts:['Stack Top','Loop Counter','Arithmetic/Return value','Source address'], ans:2, exp_en:'EAX arithmetic and return values.', exp_ar:'حسابات وقيم إرجاع.' },
  { type:'mcq', q_en:'MOV EAX, [EBP-4] - which syntax?', q_ar:'هذه الصياغة Intel أم AT&T؟', opts:['Intel','AT&T','Both','None'], ans:0, exp_en:'Intel syntax.', exp_ar:'Intel.' },
  { type:'tf', q_en:'Stack is LIFO.', q_ar:'المكدس LIFO.', ans:true, exp_en:'Last In First Out.', exp_ar:'آخر داخل أول خارج.' },
  { type:'mcq', q_en:'MZ magic hex?', q_ar:'MZ بالسداسي؟', opts:['5A4D','4D5A','4A5D','5D4A'], ans:1, exp_en:'4D 5A = MZ', exp_ar:'4D 5A' },
 ],
 ring0: [
  { type:'mcq', q_en:'Which ring has shared address space leading to BSOD on crash?', q_ar:'أي حلقة مساحة عنوان مشتركة وانهيارها شاشة زرقاء؟', opts:['Ring1','Ring2','Ring3','Ring0'], ans:3, exp_en:'Ring0 kernel.', exp_ar:'حلقة 0 النواة.' },
  { type:'mcq', q_en:'ReadFile ultimately implemented in?', q_ar:'ReadFile تنفيذها النهائي في؟', opts:['kernel32.dll','ntdll.dll','ntoskrnl.exe','user32.dll'], ans:2, exp_en:'ntoskrnl.exe', exp_ar:'نواة النظام.' },
  { type:'tf', q_en:'Windows syscall numbers are stable across versions.', q_ar:'أرقام استدعاءات ويندوز ثابتة عبر الإصدارات.', ans:false, exp_en:'They change! Linux stable.', exp_ar:'تتغير في ويندوز، ثابتة في لينكس.' },
  { type:'mcq', q_en:'SSN loaded into which register?', q_ar:'SSN يحمل في أي سجل؟', opts:['EBX','EAX','ECX','EDX'], ans:1, exp_en:'EAX', exp_ar:'EAX' },
  { type:'mcq', q_en:'Handle-based vs FD-based?', q_ar:'ويندوز Handle أم Linux FD؟', opts:['Windows FD, Linux Handle','Both Handle','Windows Handle rich metadata, Linux integer FD','Both FD'], ans:2, exp_en:'Windows Handle, Linux FD.', exp_ar:'ويندوز Handle غني، لينكس رقم.' },
 ],
 packed: [
  { type:'mcq', q_en:'Which is NOT motivation for packing?', q_ar:'أي ليس دافع للتغليف؟', opts:['Evade signatures','Make file more readable','Disrupt sandboxes','Optimize delivery'], ans:1, exp_en:'Packing makes less readable.', exp_ar:'التغليف يجعله أقل قراءة.' },
  { type:'tf', q_en:'The Packer tool is delivered to victim.', q_ar:'أداة الضاغط ترسل للضحية.', ans:false, exp_en:'Packer stays with author, only stub + payload delivered.', exp_ar:'الضاغط عند المهاجم فقط.' },
  { type:'mcq', q_en:'Packed file typically shows imports:', q_ar:'ملف مضغوط يظهر استيرادات:', opts:['Dozens of APIs','Only LoadLibrary & GetProcAddress','No imports','Only Kernel32'], ans:1, exp_en:'Only LoadLibrary/GetProcAddress is red flag.', exp_ar:'فقط LoadLibrary و GetProcAddress علامة خطر.' },
  { type:'mcq', q_en:'Flat-pack analogy means?', q_ar:'تشبيه ايكيا يعني؟', opts:['Arrives fully assembled','Arrives in pieces needs assembly on host','Cannot be assembled','Needs internet'], ans:1, exp_en:'Requires stub to assemble on victim host.', exp_ar:'يحتاج تجميع على جهاز الضحية.' },
 ]
};

let currentModule = null;
let currentSlide = 0;

function $(id){ return document.getElementById(id); }

function init(){
  renderModuleList();
  selectModule(MODULES[0].id);
  startCountdown();
  $('searchInput').addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    renderModuleList(q);
  });
  // progress
  const saved = JSON.parse(localStorage.getItem('progress')||'{}');
  let total = 0, done = 0;
  MODULES.forEach(m=>{
    const prog = saved[m.id] || [];
    total += m.count;
    done += prog.length;
  });
  updateProgress(done, total);
}

function renderModuleList(filter=''){
  const list = $('moduleList');
  list.innerHTML = '';
  MODULES.forEach(m=>{
    if(filter && !(m.title_ar.toLowerCase().includes(filter) || m.title_en.toLowerCase().includes(filter) || m.desc_ar.includes(filter))) return;
    const btn = document.createElement('button');
    btn.className = 'module-btn' + (currentModule && currentModule.id===m.id ? ' active' : '');
    btn.innerHTML = `<div style="font-size:20px">📦</div><div><b>${m.title_ar}</b><small>${m.title_en} • ${m.count} شريحة</small></div>`;
    btn.onclick = ()=> selectModule(m.id);
    list.appendChild(btn);
  });
}

function selectModule(id){
  currentModule = MODULES.find(m=>m.id===id);
  currentSlide = 0;
  renderModuleList($('searchInput').value.toLowerCase());
  renderCurrentModule();
  window.scrollTo({top:0, behavior:'smooth'});
}

function updateProgress(done, total){
  const pct = total ? Math.round(done/total*100) : 0;
  $('progressFill').style.width = pct+'%';
  $('progressText').textContent = `${pct}% مكتمل - ${done}/${total} شريحة`;
}

function markSlideViewed(){
  const saved = JSON.parse(localStorage.getItem('progress')||'{}');
  if(!saved[currentModule.id]) saved[currentModule.id]=[];
  if(!saved[currentModule.id].includes(currentSlide)){
    saved[currentModule.id].push(currentSlide);
  }
  localStorage.setItem('progress', JSON.stringify(saved));
  let total=0,done=0;
  MODULES.forEach(m=>{
    const prog = saved[m.id]||[];
    total+=m.count;
    done+=prog.length;
  });
  updateProgress(done,total);
}

function getImagePath(module, n){
  // original png path
  return `assets/slides/${module.folder}/page_${String(n).padStart(2,'0')}.png`;
}

function renderCurrentModule(){
  const container = $('contentArea');
  const m = currentModule;
  // ensure slides data length matches count, fill missing with placeholder
  let slidesData = m.slides;
  if(slidesData.length < m.count){
    for(let i=slidesData.length+1; i<=m.count; i++){
      slidesData.push({n:i, title_en:`Slide ${i}`, title_ar:`شريحة ${i}`, en:'(Original diagram)', ar:'(مخطط أصلي - انظر الصورة)', explain_ar:'هذه الشريحة تكمل الموضوع، ركز على الصورة الأصلية على اليسار.', explain_en:'Complements topic, focus on original image.', important:[], notes:'' });
    }
  }

  const expected = EXPECTED[m.id] || [];
  const quizzes = QUIZZES[m.id] || [];

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <div>
          <div class="chip critical">🔥 مهم للاختبار 99.9%</div>
          <h2 style="margin:8px 0 0">${m.title_ar}</h2>
          <div style="color:var(--muted)">${m.title_en} - ${m.desc_ar}</div>
          <div style="color:var(--muted); font-size:13px">${m.desc_en}</div>
        </div>
        <div class="chip">📘 ${m.count} شريحة</div>
      </div>
      <div class="card-body">
        <div class="tabs">
          <button class="tab active" onclick="switchTab('slides')">📸 الشرائح + ترجمة</button>
          <button class="tab" onclick="switchTab('expected')">🎯 أسئلة متوقعة 99.9%</button>
          <button class="tab" onclick="switchTab('quiz')">📝 اختبار تفاعلي</button>
          <button class="tab" onclick="switchTab('notes')">📒 ملاحظات وملخص</button>
        </div>

        <div id="tab-slides">
          <div class="slide-viewer" style="margin-top:16px; border:1px solid var(--border); border-radius:16px; overflow:hidden">
            <div class="slide-main">
              <img id="mainSlideImg" src="${getImagePath(m,1)}" alt="slide"/>
              <div class="slide-controls">
                <button onclick="prevSlide()">‹</button>
                <span style="color:white; display:flex; align-items:center; font-weight:700" id="slideCounter">1 / ${m.count}</span>
                <button onclick="nextSlide()">›</button>
                <button onclick="openFullscreen()" style="background:#f59e0b">⛶</button>
              </div>
            </div>
            <div class="slide-side">
              <div style="padding:12px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border)">
                <b>الشرائح - اختر للقفز</b>
                <span class="kbd">استخدم الأسهم ← →</span>
              </div>
              <div class="slide-thumbs" id="thumbContainer">
                ${Array.from({length:m.count}, (_,i)=>`
                  <div class="thumb ${i===0?'active':''}" data-idx="${i}" onclick="goSlide(${i})"><img src="${getImagePath(m,i+1)}" loading="lazy"/></div>
                `).join('')}
              </div>
              <div class="slide-transcript" id="slideTranscript"></div>
            </div>
          </div>
        </div>

        <div id="tab-expected" style="display:none">
          <div style="margin-top:16px">
            <div class="note">🌟 هذه الأسئلة مستخرجة بأسلوب تحليل اختبارات سابقة وتوقعات 99.9% - احفظها كاملة!</div>
            ${expected.map((e,i)=>`
              <div class="quiz-card">
                <div style="display:flex; justify-content:space-between"><b>س${i+1}</b> ${e.important?'<span class="chip important">⭐ مهم جداً</span>':''}</div>
                <div class="quiz-q">🇸🇦 ${e.q_ar}<br><small style="color:var(--muted)">🇺🇸 ${e.q_en}</small></div>
                <div class="highlight"><b>✅ الجواب النموذجي:</b> ${e.a}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div id="tab-quiz" style="display:none">
          <div id="quizContainer" style="margin-top:16px"></div>
          <div style="display:flex; gap:10px; margin-top:12px">
            <button class="btn" onclick="renderQuiz()">🔄 إعادة الاختبار</button>
            <button class="btn btn-outline" onclick="showQuizResults()">📊 عرض النتائج</button>
          </div>
          <div id="quizResult" style="margin-top:14px"></div>
        </div>

        <div id="tab-notes" style="display:none">
          <div style="margin-top:16px">
            <div class="bilingual">
              <div class="lang-col">
                <h4>📝 ملخص عربي سريع للحفظ</h4>
                <ul id="notesAr"></ul>
                <div class="explain-box">
                  <b>🧠 طريقة الفهم السريع:</b>
                  <div id="explainFastAr"></div>
                </div>
              </div>
              <div class="lang-col" style="direction:ltr">
                <h4>📝 Quick English Summary</h4>
                <ul id="notesEn"></ul>
                <div class="explain-box">
                  <b>🧠 Fast Understanding:</b>
                  <div id="explainFastEn"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
  renderSlideTranscript(0);
  renderNotes();
  renderQuiz();
}

function switchTab(name){
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  event.target.classList.add('active');
  ['slides','expected','quiz','notes'].forEach(tab=>{
    const el = document.getElementById('tab-'+tab);
    if(el) el.style.display = tab===name ? 'block' : 'none';
  });
  if(name==='slides'){
    document.querySelectorAll('.tab')[0].classList.add('active');
  }
}

function prevSlide(){ if(currentSlide>0){ currentSlide--; updateSlideView(); } }
function nextSlide(){ if(currentSlide < currentModule.count-1){ currentSlide++; updateSlideView(); } }
function goSlide(i){ currentSlide=i; updateSlideView(); }

function updateSlideView(){
  const m = currentModule;
  $('mainSlideImg').src = getImagePath(m, currentSlide+1);
  $('slideCounter').textContent = `${currentSlide+1} / ${m.count}`;
  document.querySelectorAll('.thumb').forEach(t=>{
    t.classList.toggle('active', parseInt(t.dataset.idx)===currentSlide);
  });
  renderSlideTranscript(currentSlide);
  markSlideViewed();
}

function renderSlideTranscript(idx){
  const m = currentModule;
  const slide = m.slides[idx] || {n:idx+1, title_en:`Slide ${idx+1}`, title_ar:`شريحة ${idx+1}`, en:'', ar:'', explain_ar:'', explain_en:'', important:[], notes:''};
  const container = $('slideTranscript');
  if(!container) return;
  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center">
      <b>📌 ${slide.title_ar}</b>
      <span class="chip">${slide.n}/${m.count}</span>
    </div>
    <div style="font-size:12px; color:var(--muted); margin:4px 0">${slide.title_en}</div>

    <div class="transcript-block">
      <b>🇺🇸 Original English (from slide):</b><br>${slide.en}
    </div>
    <div class="transcript-block" style="background:#fff7ed; border-color:#fed7aa">
      <b>🇸🇦 الترجمة العربية الحرفية:</b><br>${slide.ar}
    </div>
    <div class="explain-box">
      <b>💡 شرح مبسط يفهمك بسرعة (عربي):</b><br>${slide.explain_ar || 'ركز على الصورة الأصلية، هذه الشريحة تشرح المفهوم بصرياً.'}
    </div>
    <div class="explain-box" style="direction:ltr">
      <b>💡 Simple English:</b><br>${slide.explain_en || 'Focus on original diagram.'}
    </div>
    ${slide.important && slide.important.length ? `<div class="highlight">⭐ <b>مهم جداً للاختبار:</b><ul>${slide.important.map(i=>`<li>${i}</li>`).join('')}</ul></div>` : ''}
    ${slide.notes ? `<div class="note">📝 <b>ملاحظة:</b> ${slide.notes}</div>` : ''}
  `;
}

function renderNotes(){
  const m = currentModule;
  const arList = $('notesAr');
  const enList = $('notesEn');
  if(!arList) return;
  const pointsAr = [];
  const pointsEn = [];
  m.slides.forEach(s=>{
    if(s.important) pointsAr.push(...s.important);
  });
  // summarize
  const summaryAr = {
    static_triage: ['الترتيب: فحص أولي -> نصوص -> تغليف -> PE -> استنتاج','MD5 بصمة','ASCII 1 بايت Unicode 2 بايت','رسائل الخطأ أثمن','Virtual ≈ Raw طبيعي وإلا مضغوط','PEiD يكشف UPX','LoadLibrary+GetProcAddress=مضغوط','SetWindowsHookEx=كيلوجر','...\\Run=ثبات','Resource Hacker يكشف تنكر'],
    decoding: ['Assembly حقيقة نهائية','Compiler Source->Machine','EAX رجوع ECX عداد','Stack LIFO Heap فوضوي','MZ=4D5A','IDA للـ native و dnSpy للـ .NET','Entropy عالي=مضغوط'],
    disassembler_blueprint: ['Ring0 نواة Ring3 مستخدم','EIP يتحكم بتنفيذ','Intel dest,src و AT&T src,dest'],
    ring0: ['Ring3 معزول Ring0 يوقع النظام','ReadFile->NtReadFile->ntoskrnl','SSN في EAX يتغير كل إصدار','Syscall ويندوز غير ثابت لينكس ثابت'],
    packed: ['3 دوافع: توقيع ساندبوكس حجم','Packer عند المهاجم Stub عند الضحية','LoadLibrary+GetProcAddress علامة','ايكيا يصل مفكك']
  };
  const summaryEn = {
    static_triage: ['Order: triage->strings->packing->PE->synthesis','MD5 fingerprint','ASCII 1B Unicode 2B','Error messages most valuable','Virtual vs Raw mismatch=packed','PEiD detects UPX','2 imports=packed red flag','SetWindowsHookEx=keylogger','Run key=persistence','Resource Hacker spoof check'],
    decoding: ['Assembly ground truth','EAX return ECX loop','Stack LIFO','MZ 4D5A','IDA vs dnSpy'],
    disassembler_blueprint: ['Ring levels','Registers','Intel vs AT&T'],
    ring0: ['Ring3 isolated Ring0 BSOD','API flow','SSN in EAX','Windows syscall unstable'],
    packed: ['3 motivations','3 pillars','2 imports flag','Flat-pack analogy']
  };
  const ar = summaryAr[m.id] || pointsAr.slice(0,12);
  const en = summaryEn[m.id] || pointsAr.slice(0,12);
  arList.innerHTML = ar.map(p=>`<li>✅ ${p}</li>`).join('');
  enList.innerHTML = en.map(p=>`<li>✅ ${p}</li>`).join('');
  const fastAr = $('explainFastAr');
  const fastEn = $('explainFastEn');
  if(fastAr) fastAr.innerHTML = `
    تخيل التحقيق كفيلم: أولاً تأخذ بصمة (هاش)، تسأل الشرطة (VirusTotal)، تفتش الغرفة (strings)، لو الغرفة فاضية تماماً معناها المجرم أخفى الأدلة (packing)، تأخذ عدسة مكبرة تشوف هيكل البيت (PE)، تشوف الأدوات المستخدمة (DLLs) تستنتج الجريمة (hypothesis). لو مافي أدلة كافية تحول للمخفر الكبير (Dynamic Analysis).
  `;
  if(fastEn) fastEn.innerHTML = `
    Think as detective: Take fingerprint (hash), ask police DB (VirusTotal), search room for notes (strings). Empty room = evidence hidden (packed). Use magnifier for house blueprint (PE), check tools used (DLL imports) to guess crime (hypothesis). If no clues, go to interrogation (Dynamic).
  `;
}

let quizScore = 0;
let quizAnswered = 0;

function renderQuiz(){
  const cont = $('quizContainer');
  const res = $('quizResult');
  if(!cont) return;
  quizScore=0; quizAnswered=0;
  if(res) res.innerHTML='';
  const qs = QUIZZES[currentModule.id] || [];
  // shuffle
  const shuffled = [...qs].sort(()=>0.5-Math.random()).slice(0,8);
  cont.innerHTML = shuffled.map((q,i)=>`
    <div class="quiz-card" data-idx="${i}" data-ans="${q.ans}" data-type="${q.type}">
      <div class="quiz-q">${i+1}. ${q.q_ar}<br><small style="color:var(--muted)">${q.q_en}</small> <span class="chip">${q.type==='mcq'?'اختيارات':'صح/خطأ'}</span></div>
      <div class="quiz-options">
        ${q.type==='mcq' ? q.opts.map((opt,oi)=>`
          <div class="quiz-opt" data-opt="${oi}" onclick="answerQuiz(this, ${i}, ${oi}, ${q.ans})">
            <span style="width:22px; height:22px; border:1px solid var(--border); border-radius:50%; display:inline-flex; align-items:center; justify-content:center">${['A','B','C','D'][oi]}</span>
            ${opt}
          </div>
        `).join('') : `
          <div class="quiz-opt" data-opt="1" onclick="answerQuiz(this, ${i}, 1, ${q.ans?1:0})">✅ صح</div>
          <div class="quiz-opt" data-opt="0" onclick="answerQuiz(this, ${i}, 0, ${q.ans?1:0})">❌ خطأ</div>
        `}
      </div>
      <div class="explain-box" style="display:none; margin-top:10px" id="exp-${i}">
        <b>📘 الشرح:</b> ${q.exp_ar}<br><small>${q.exp_en}</small>
      </div>
    </div>
  `).join('');
}

function answerQuiz(el, qIdx, chosen, correct){
  const card = el.closest('.quiz-card');
  if(card.dataset.done==='1') return;
  card.dataset.done='1';
  quizAnswered++;
  const opts = card.querySelectorAll('.quiz-opt');
  opts.forEach(o=>{
    const oi = parseInt(o.dataset.opt);
    if(oi===correct){
      o.classList.add('correct');
    } else if(oi===chosen && chosen!==correct){
      o.classList.add('wrong');
    }
    o.style.pointerEvents='none';
  });
  if(chosen===correct){ quizScore++; }
  document.getElementById(`exp-${qIdx}`).style.display='block';
  if(quizAnswered===document.querySelectorAll('#quizContainer .quiz-card').length){
    showQuizResults();
  }
}

function showQuizResults(){
  const res = $('quizResult');
  const total = document.querySelectorAll('#quizContainer .quiz-card').length;
  const pct = total? Math.round(quizScore/total*100):0;
  res.innerHTML = `
    <div class="card" style="border:2px solid ${pct>=70?'var(--success)':'var(--danger)'}">
      <div class="card-body" style="text-align:center">
        <h2>${pct>=70?'🎉 ممتاز!':'💪 شد حيلك'}</h2>
        <div style="font-size:36px; font-weight:900">${quizScore}/${total} - ${pct}%</div>
        <div style="color:var(--muted)">${pct>=90?'جاهز للاختبار 99.9%':'راجع الشرائح المهمة'}</div>
        <div style="margin-top:12px">
          <button class="btn" onclick="renderQuiz()">🔄 إعادة</button>
        </div>
      </div>
    </div>
  `;
}

function openFullscreen(){
  const img = $('mainSlideImg');
  if(img.requestFullscreen) img.requestFullscreen();
  else window.open(img.src, '_blank');
}

function startCountdown(){
  // exam after tomorrow = 2 days from now (Aug 14 +2 = Aug16)
  const examDate = new Date();
  examDate.setDate(examDate.getDate()+2);
  examDate.setHours(9,0,0,0);
  setInterval(()=>{
    const now = new Date();
    const diff = examDate - now;
    if(diff<=0){ $('countdown').textContent='🎯 اليوم هو يوم الاختبار! بالتوفيق!'; return; }
    const d = Math.floor(diff/86400000);
    const h = Math.floor(diff%86400000/3600000);
    const m = Math.floor(diff%3600000/60000);
    $('countdown').textContent = `⏰ باقي للاختبار: ${d} يوم ${h} ساعة ${m} دقيقة - الاختبار ${examDate.toLocaleDateString('ar-EG')}`;
  }, 1000);
}

document.addEventListener('keydown', e=>{
  if(!currentModule) return;
  if(e.key==='ArrowRight'){ nextSlide(); }
  if(e.key==='ArrowLeft'){ prevSlide(); }
});

window.addEventListener('DOMContentLoaded', init);
