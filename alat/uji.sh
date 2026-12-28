#!/bin/bash
# Semua uji: aturan (Node), server HP (Java), dan tampilan (Chromium).
set -euo pipefail
export TZ=Asia/Jakarta  # jam di dalam uji ditulis dalam WIB
cd "$(dirname "$0")/.."
python3 alat/rakit.py
node --test uji/inti.test.js
mkdir -p build/kelas
javac -nowarn -encoding UTF-8 -d build/kelas app/src/main/java/id/dempo/kids/{ServerHp,Logo}.java uji/UjiServer.java
java -cp build/kelas UjiServer
python3 uji/tampilan.py
