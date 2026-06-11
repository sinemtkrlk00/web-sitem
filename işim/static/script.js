console.log("Sinem'in Sihirli JS Dosyası Yüklendi! ✨🚀");

document.addEventListener("DOMContentLoaded", function() {
    // ==========================================
    // 1. SAF DATA-THEME GECE MODU HAFIZASI 🌙
    // ==========================================
    const buton = document.getElementById('mode-toggle');
    const gunduzAmpulu = document.getElementById('ampul-acik') || document.querySelector('.ampul-acik');
    const geceAmpulu = document.getElementById('ampul-kapali') || document.querySelector('.ampul-kapali');

    // 1. Açılışta hafızadaki temayı yükle (Varsayılan: light)
    const mevcutTema = localStorage.getItem('tema') || 'light';
    
    // Sadece data-theme ekliyoruz (Senin istediğin gibi)
    document.documentElement.setAttribute('data-theme', mevcutTema);

    // Açılışta ampulleri ayarla
    if (gunduzAmpulu && geceAmpulu) {
        gunduzAmpulu.style.display = mevcutTema === 'dark' ? 'none' : 'block';
        geceAmpulu.style.display = mevcutTema === 'dark' ? 'block' : 'none';
    }

    // 2. Butona basınca temayı değiştir ve kaydet
    if (buton) {
        buton.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Şu anki temayı kontrol et, tam tersine çevir
            const suAnkiMod = document.documentElement.getAttribute('data-theme');
            const yeniMod = (suAnkiMod === 'dark') ? 'light' : 'dark';
            
            // Yeni temayı uygula ve kaydet
            document.documentElement.setAttribute('data-theme', yeniMod);
            localStorage.setItem('tema', yeniMod);
            
            // Ampulleri değiştir
            if (gunduzAmpulu && geceAmpulu) {
                gunduzAmpulu.style.display = yeniMod === 'dark' ? 'none' : 'block';
                geceAmpulu.style.display = yeniMod === 'dark' ? 'block' : 'none';
            }
        });
    }

    // ==========================================
    // 2. SAYFA YENİLENİNCE KALINAN YERİ HATIRLA
    // ==========================================
    const sonKalinanYer = localStorage.getItem('aktifSekme');
    if (sonKalinanYer && document.getElementById(sonKalinanYer) && sonKalinanYer !== 'hikayeOkuma') {
        sayfaac(null, sonKalinanYer);
    }

    // ==========================================
    // 3. YORUM FORMU GÖNDERME İŞLEMİ
    // ==========================================
    const form = document.getElementById("yorumFormu"); 
    if (form) {
        form.addEventListener("submit", function(event) {
            event.preventDefault(); 
            const isimKutusu = document.querySelector("input[name='kullanici_adi']") || document.getElementById("isimKutusu");
            const yorumKutusu = document.querySelector("textarea[name='kullanici_yorumu']") || document.getElementById("yorumKutusu");
            const hataMesaji = document.getElementById("ozel-hata-mesaji");
            const basariMesaji = document.getElementById("basari-mesaji");
            
            const isim = isimKutusu ? isimKutusu.value : "";
            const yorum = yorumKutusu ? yorumKutusu.value : "";

            if (isim.trim() === "" || yorum.trim() === "") {
                if(hataMesaji) hataMesaji.style.display = "block";
                if(basariMesaji) basariMesaji.style.display = "none";
            } else {
                if(hataMesaji) hataMesaji.style.display = "none";
                if(basariMesaji) basariMesaji.style.display = "block";
                
                let yorumListesi = JSON.parse(localStorage.getItem('sineminYorumlari')) || [];
                yorumListesi.push({
                    isim: isim,
                    metin: yorum,
                    tarih: new Date().toLocaleDateString('tr-TR')
                });
                localStorage.setItem('sineminYorumlari', JSON.stringify(yorumListesi));
                yorumlariYukle();
                form.reset(); 
            }
        });
    }
}); // İŞTE UNUTTUĞUM KAPATMA PARANTEZİ BURADA! 😅

// ==========================================
// 4. SAYFA VE MENÜ GEÇİŞ SİSTEMİ (Ortak)
// ==========================================
function sayfaac(event, sayfaId) {
    if(event) event.preventDefault(); 

    const sayfalar = document.querySelectorAll('.tamekransayfa');
    sayfalar.forEach(sayfa => sayfa.style.display = 'none');

    const secilenSayfa = document.getElementById(sayfaId);
    if(secilenSayfa) secilenSayfa.style.display = 'block';

    const yanMenu = document.getElementById('yanMenu');
    const adminYanMenu = document.getElementById('adminYanMenu');
    if(yanMenu) yanMenu.classList.remove('aktif');
    if(adminYanMenu) adminYanMenu.classList.remove('aktif');

    if(sayfaId === 'gorusleriniz' && typeof yorumlariYukle === "function") {
        yorumlariYukle();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if(sayfaId !== 'hikayeOkuma') {
        localStorage.setItem('aktifSekme', sayfaId);
    }
}

// Ana Sayfa Menü Butonu
const menuBtn = document.getElementById('menuacbtn');
if (menuBtn) {
    menuBtn.onclick = (e) => { 
        e.stopPropagation(); 
        document.getElementById('yanMenu').classList.toggle('aktif'); 
    };
}

// Admin Menü Butonu
function menuAcKapat() { 
    let adminYanMenu = document.getElementById('adminYanMenu');
    if (adminYanMenu) adminYanMenu.classList.toggle('aktif'); 
}

// ==========================================
// 5. HİKAYE OKUMA SİSTEMİ
// ==========================================
function hikayeOku(baslik, gizliKutuId) {
    let okumaBaslik = document.getElementById('okuma-baslik');
    let okumaMetin = document.getElementById('okuma-metin');
    let gizliKutu = document.getElementById(gizliKutuId);
    
    if(okumaBaslik && okumaMetin && gizliKutu) {
        okumaBaslik.innerText = baslik;
        okumaMetin.innerHTML = gizliKutu.innerHTML; 
        sayfaac(null, 'hikayeOkuma');
    }
}

// ==========================================
// 6. ARAMA MOTORLARI
// ==========================================
function kartAra() {
    const aramaKutusu = document.getElementById('aramaKutusu');
    if(!aramaKutusu) return;
    const arananKelime = aramaKutusu.value.toLowerCase();
    document.querySelectorAll('#yazilarim .vitrin-kart').forEach(kart => {
        const baslik = kart.querySelector('.kart-baslik').innerText.toLowerCase();
        kart.style.display = baslik.includes(arananKelime) ? 'block' : 'none';
    });
}

function projeAra() {
    const aramaProjeler = document.getElementById('aramaProjeler');
    if(!aramaProjeler) return;
    const arananKelime = aramaProjeler.value.toLowerCase();
    document.querySelectorAll('.proje-kart').forEach(proje => {
        const baslik = proje.querySelector('.kart-baslik').innerText.toLowerCase();
        proje.style.display = baslik.includes(arananKelime) ? 'block' : 'none';
    });
}

// ==========================================
// 7. ADMİN PANELİ: TAM EKRAN EDİTÖR
// ==========================================
function tamEkranEditorAc(tur) {
    let gizliTur = document.getElementById('gizliTur');
    if(!gizliTur) return; 

    let turBaslik = document.getElementById('editorTurBaslik');
    let baslikInput = document.getElementById('editorBaslik');
    let icerikAlan = document.getElementById('editorIcerik');

    gizliTur.value = tur;
    baslikInput.value = "";
    icerikAlan.innerHTML = "";
    document.execCommand('removeFormat', false, null);

    if (tur === 'roman') { turBaslik.innerText = "📖 Roman Yaz"; baslikInput.placeholder = "Bölüm Adı..."; } 
    else if (tur === 'siir') { turBaslik.innerText = "📜 Şiir Paylaş"; baslikInput.placeholder = "Şiir Başlığı..."; } 
    else if (tur === 'yazi') { turBaslik.innerText = "✍️ Düz Yazı Ekle"; baslikInput.placeholder = "Yazı Konusu..."; } 
    else if (tur === 'proje') { turBaslik.innerText = "💻 Yeni Proje"; baslikInput.placeholder = "Proje Adı..."; }

    document.getElementById('tamEkranEditor').style.display = "flex";
    document.body.style.overflow = "hidden"; 
}

function editorKapat() { 
    let editor = document.getElementById('tamEkranEditor');
    if(editor) {
        editor.style.display = "none"; 
        document.body.style.overflow = "auto";
    }
}

function yaziFormatiYap(komut, deger = null) {
    document.execCommand(komut, false, deger);
    butonDurumlariniGuncelle();
    document.getElementById('editorIcerik').focus();
}

function butonDurumlariniGuncelle() {
    const komutlar = ['bold', 'italic', 'underline', 'justifyLeft', 'justifyCenter', 'justifyRight'];
    komutlar.forEach(komut => {
        document.querySelectorAll('.arac-buton').forEach(btn => {
            if(btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(komut)) {
                btn.classList.toggle('active', document.queryCommandState(komut));
            }
        });
    });
}

let editorIcerik = document.getElementById('editorIcerik');
if (editorIcerik) {
    editorIcerik.addEventListener('keyup', butonDurumlariniGuncelle);
    editorIcerik.addEventListener('mouseup', butonDurumlariniGuncelle);
}

function yaziyiKaydet() {
    let baslik = document.getElementById('editorBaslik').value;
    let icerikHTML = document.getElementById('editorIcerik').innerHTML;
    
    if(baslik.trim() === "" || icerikHTML.trim() === "") {
        alert("Lütfen başlık ve içerik kısımlarını doldur! 🎀");
        return;
    }

    document.getElementById('gizliBaslik').value = baslik;
    document.getElementById('gizliIcerik').value = icerikHTML;
    document.getElementById('gercekForm').submit();
}

// ==========================================
// 8. GÖRÜŞLER & YORUM LİSTELEME
// ==========================================
function yorumlariYukle() {
    const yorumAlani = document.getElementById('yorumlar-listesi');
    if(!yorumAlani) return;

    let yorumListesi = JSON.parse(localStorage.getItem('sineminYorumlari')) || [];
    yorumAlani.innerHTML = ''; 

    yorumListesi.forEach(yorum => {
        yorumAlani.innerHTML += `
            <div style="background: rgba(255, 255, 255, 0.8); padding: 15px; margin-bottom: 10px; border-radius: 10px; border-left: 4px solid #8c235c;">
                <strong style="color: #8c235c; font-size: 1.1rem;">${yorum.isim}</strong> 
                <span style="font-size:12px; color: #6d1b47; opacity: 0.8; margin-left: 10px;">(${yorum.tarih})</span>
                <p style="margin-top: 8px; color: #6d1b47;">"${yorum.metin}"</p>
            </div>
        `;
    });
}