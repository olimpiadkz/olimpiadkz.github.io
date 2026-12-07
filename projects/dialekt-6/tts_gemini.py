"""Диктор мәтінін кадр-кадр Gemini TTS (Kore) арқылы дыбыстау. Кілт: GEMINI_API_KEY (ортада)."""
import base64, json, os, subprocess, sys, urllib.request

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "video", "assets", "vo")
MODEL = "gemini-3.8-flash-tts"
STYLE = "Read aloud in Kazakh, warmly and clearly, like a friendly teacher explaining to 12-year-old pupils: "
LINES = {
    "s1": "Сәлеметсіздер ме, балалар! Бір күні Алматыдан келген Айбек Шымкенттегі досына: «Маған қияр берші», — депті. Досы күліп: «Бәдірең бе? Ал, мә!» — депті. Екеуі бір затты екі түрлі атады. Сонда қайсысы дұрыс?",
    "s2": "Екеуі де дұрыс! Тек біреуі — әдеби сөз, екіншісі — диалект сөз. Диалект сөздер деп белгілі бір жердің, өңірдің тұрғындары ғана қолданатын сөздерді айтамыз. Олар бүкіл халыққа бірдей түсінікті бола бермейді.",
    "s3": "Ал әдеби тіл — бүкіл қазақ халқына ортақ, жазуда, кітапта, теледидарда, мектепте қолданылатын тіл. «Қияр» — әдеби сөз. «Бәдірең» — оңтүстік өңірде айтылатын диалект сөз.",
    "s4": "Еліміз кең болғандықтан, бір затты әр өңірде әр түрлі атайды. Мысалы, оңтүстікте қиярды — бәдірең, асқабақты — кәді, қоразды әтеш дейді. Сіріңкені оңтүстікте шырпы, батыста күкірт деп атайды. Ал батыс өңірде шелекті бедре дейді.",
    "s5": "Диалект сөздер — сол жерде ұзақ уақыт бойы өмір сүрген халықтың тұрмысынан, кәсібінен, көрші елдермен араласуынан пайда болған. Сондықтан олар — тіліміздің бай қазынасы.",
    "s6": "Жазушылар кейіпкердің қай жерден екенін, оның сөйлеу ерекшелігін көрсету үшін шығармаларында диалект сөздерді әдейі қолданады. Мұндай сөздердің мағынасын диалектологиялық сөздіктен табуға болады.",
    "s7": "Есте сақтайық: отбасында, жерлестермен сөйлескенде диалект сөздерді қолдана беруге болады. Ал сабақта, ресми жерде, жазбаша жұмыста әдеби тілде сөйлеп, әдеби тілде жазамыз.",
    "s8": "Ал енді сен ойланып көр: сенің туған өлкеңде қандай диалект сөздер айтылады? Ата-әжеңнен сұрап, үш сөз жазып кел!",
}

def tts(name, text):
    wav = os.path.join(OUT, f"{name}.wav")
    if os.path.exists(wav):
        print("бар:", name); return
    body = {"contents": [{"parts": [{"text": STYLE + text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Kore"}}}}}
    req = urllib.request.Request(
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent",
        data=json.dumps(body).encode(), method="POST",
        headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
    r = json.load(urllib.request.urlopen(req, timeout=180))
    part = r["candidates"][0]["content"]["parts"][0]["inlineData"]
    raw = os.path.join(OUT, f"{name}.raw")
    open(raw, "wb").write(base64.b64decode(part["data"]))
    src = ["-i", raw] if "wav" in part.get("mimeType", "") else ["-f", "s16le", "-ar", "24000", "-ac", "1", "-i", raw]
    # басы мен аяғындағы үнсіздікті кесу
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *src, "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.25",
                    "-ar", "44100", wav], check=True)
    os.remove(raw)
    print("дайын:", name, part.get("mimeType"))

os.makedirs(OUT, exist_ok=True)
for n in (sys.argv[1:] or LINES):
    tts(n, LINES[n])
