#!/usr/bin/env python3
"""Аудио/видеоны мәтінге айналдыру (faster-whisper).

Қолдану:
  python3 transcribe.py ФАЙЛ [--lang kk] [--model large-v3] [--out нәтиже.txt]

--lang: kk (қазақ, әдепкі), ru, en, ... немесе auto
--model: large-v3 (ең дәл, әдепкі), medium, small (жылдам, бірақ қазақшаны нашар таниды)
"""
import argparse, os, subprocess, sys, shutil

# HF Hub-тың xet жүктеу жолы прокси арқылы бұғатталады — қарапайым HTTPS-ке ауысамыз
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")


def ensure_deps():
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg табылмады. Орнатыңыз: apt-get install -y ffmpeg")
    try:
        import faster_whisper  # noqa: F401
    except ImportError:
        print("faster-whisper орнатылуда...", file=sys.stderr)
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "faster-whisper"])


def load_audio(path):
    """ffmpeg арқылы 16 кГц моно сигналға айналдырамыз.
    faster-whisper-дің өз декодері (av) нұсқа сәйкессіздігінен құлауы мүмкін,
    сондықтан оны айналып өтіп, numpy массивін тікелей береміз."""
    import numpy as np
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
        check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def fmt(t):
    m, s = divmod(int(t), 60)
    return f"{m:02d}:{s:02d}"


def main():
    p = argparse.ArgumentParser()
    p.add_argument("file")
    p.add_argument("--lang", default="kk")
    p.add_argument("--model", default="large-v3")
    p.add_argument("--out")
    a = p.parse_args()

    ensure_deps()
    from faster_whisper import WhisperModel

    audio = load_audio(a.file)
    print(f"Ұзақтығы: {fmt(len(audio) / 16000)}", file=sys.stderr)
    model = WhisperModel(a.model, device="cpu", compute_type="int8",
                         cpu_threads=os.cpu_count() or 4)
    segs, info = model.transcribe(audio, language=None if a.lang == "auto" else a.lang,
                                  beam_size=5)
    lines = [f"[{fmt(s.start)}] {s.text.strip()}" for s in segs]
    text = "\n".join(lines)
    print(text)
    if a.out:
        with open(a.out, "w", encoding="utf-8") as f:
            f.write(text + "\n")


if __name__ == "__main__":
    main()
