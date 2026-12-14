
import re
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment

BASE_URL = "https://ecampus.binainsani.ac.id/binainsani/login"
PROFILE_DIR = "ecampus_browser_profile"

def extract_tasks(page):
    """Mengambil kartu tugas dari halaman e-Learning."""

    cards = page.evaluate(r"""
    () => {
        const elements = [...document.querySelectorAll('div, td, li')];

        const candidates = elements.filter(el => {
            const text = (el.innerText || '').trim();

            return text.length > 30 &&
                   text.length < 1800 &&
                   /Matakuliah\s+/i.test(text) &&
                   /Upload\s*:/i.test(text) &&
                   /Tugas pertemuan ke:/i.test(text);
        });

        // Ambil elemen terkecil yang masih memuat informasi satu tugas.
        return candidates.filter(el =>
            ![...el.children].some(child => {
                const text = (child.innerText || '').trim();
                return text.length > 30 &&
                       text.length < 1800 &&
                       /Matakuliah\s+/i.test(text) &&
                       /Upload\s*:/i.test(text) &&
                       /Tugas pertemuan ke:/i.test(text);
            })
        ).map(el => (el.innerText || '').trim());
    }
    """)

    tasks = []

    for text in cards:
        course_match = re.search(
            r"Matakuliah\s+(.*?)\s+semester\s+\d+",
            text,
            re.IGNORECASE
        )

        status_match = re.search(
            r"Anda Sudah Upload|Belum Upload",
            text,
            re.IGNORECASE
        )

        date_match = re.search(
            r"\b(\d{2}-\d{2}-\d{4}\s+\d{2}:\d{2})\b",
            text
        )

        title = text.splitlines()[0].strip()

        if not course_match or not status_match:
            continue

        nama_matkul = course_match.group(1).strip()

        status = (
            "Sudah Upload"
            if "Sudah Upload" in status_match.group(0)
            else "Belum Upload"
        )

        # Tanggal pada kartu belum tentu deadline sebenarnya.
        tanggal = date_match.group(1) if date_match else "Tidak ditemukan"

        detail = (
            f"Nama tugas: {title}\n"
            f"Informasi kartu:\n{text}"
        )

        tasks.append({
            "nama_matkul": nama_matkul,
            "deadline": tanggal,
            "status_upload": status,
            "detail": detail
        })

    # Hilangkan duplikasi berdasarkan isi tugas.
    unique_tasks = []
    seen = set()

    for task in tasks:
        key = (
            task["nama_matkul"],
            task["detail"]
        )

        if key not in seen:
            seen.add(key)
            unique_tasks.append(task)

    return unique_tasks


def export_json(tasks):
    with open("ecampus_tugas.json", "w", encoding="utf-8") as file:
        json.dump(tasks, file, ensure_ascii=False, indent=4)


def export_excel(tasks):
    wb = Workbook()
    ws = wb.active
    ws.title = "Daftar Tugas"

    headers = [
        "Nama Matkul",
        "Deadline",
        "Status Upload",
        "Detail"
    ]

    ws.append(headers)

    for cell in ws[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill(
            start_color="263B5E",
            end_color="263B5E",
            fill_type="solid"
        )
        cell.alignment = Alignment(horizontal="center")

    for task in tasks:
        ws.append([
            task["nama_matkul"],
            task["deadline"],
            task["status_upload"],
            task["detail"]
        ])

    ws.column_dimensions["A"].width = 38
    ws.column_dimensions["B"].width = 23
    ws.column_dimensions["C"].width = 20
    ws.column_dimensions["D"].width = 75

    for row in ws.iter_rows(min_row=2):
        for cell in row:
            cell.alignment = Alignment(
                vertical="top",
                wrap_text=True
            )

    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions

    wb.save("ecampus_tugas.xlsx")


def main():
    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            PROFILE_DIR,
            headless=False,
            viewport={"width": 1366, "height": 900}
        )

        page = context.pages[0] if context.pages else context.new_page()

        page.goto(BASE_URL, wait_until="domcontentloaded")

        print("\n===================================")
        print("       ECAMPUS TASK SCRAPER")
        print("===================================")

        print("\nJika belum login, silakan login secara manual.")
        print("Setelah berhasil login, buka menu e-Learning.")
        print("Aktifkan filter Tugas saja.")

        input("\nTekan ENTER setelah halaman tugas siap... ")

        page.wait_for_timeout(3000)

        current_url = page.url.lower()
        page_text = page.locator("body").inner_text()

        # Validasi login: jangan scrape halaman login.
        if (
            "login" in current_url
            or page.locator("#username").count() > 0
            or page.locator("#password").count() > 0
        ):
            print("\n[ERROR] Browser masih berada di halaman login.")
            print("Silakan login terlebih dahulu, lalu jalankan ulang script.")
            page.screenshot(path="ecampus_debug.png", full_page=True)
            context.close()
            return

        # Validasi halaman tugas.
        if (
            "Matakuliah" not in page_text
            or "Upload" not in page_text
        ):
            print("\n[ERROR] Informasi tugas belum ditemukan.")
            print("Pastikan menu e-Learning dan filter Tugas sudah aktif.")

            page.screenshot(path="ecampus_debug.png", full_page=True)

            Path("ecampus_debug.html").write_text(
                page.content(),
                encoding="utf-8"
            )

            print("Debug disimpan sebagai ecampus_debug.html")
            context.close()
            return

        print("\n[INFO] Mengambil data tugas...")

        tasks = extract_tasks(page)

        if not tasks:
            print("[ERROR] Tidak ada kartu tugas yang berhasil diekstrak.")

            Path("ecampus_debug.html").write_text(
                page.content(),
                encoding="utf-8"
            )

            page.screenshot(path="ecampus_debug.png", full_page=True)
            context.close()
            return

        export_json(tasks)
        export_excel(tasks)

        print(f"\n[BERHASIL] {len(tasks)} tugas ditemukan.")
        print("[FILE] ecampus_tugas.xlsx")
        print("[FILE] ecampus_tugas.json")

        for index, task in enumerate(tasks, start=1):
            print(
                f"\n{index}. {task['nama_matkul']}"
                f"\n   Status: {task['status_upload']}"
                f"\n   Tanggal kartu: {task['deadline']}"
            )

        input("\nTekan ENTER untuk menutup browser...")
        context.close()


if __name__ == "__main__":
    main()
