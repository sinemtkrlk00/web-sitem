console.log("Sinem'in Sihirli JS Dosyası Yüklendi! ✨🚀");

document.addEventListener("DOMContentLoaded", function() {
    
   // ==========================================
    // 1. SAF DATA-THEME GECE MODU HAFIZASI 🌙
    // ==========================================
    const buton = document.getElementById('mode-toggle');
    const gunduzAmpulu = document.getElementById('ampul-acik') || document.querySelector('.ampul-acik');
    const geceAmpulu = document.getElementById('ampul-kapali') || document.querySelector('.ampul-kapali');
    const temaButonlari = document.querySelectorAll('.tema-btn');

    // Açılışta hafızadaki temayı yükle (Varsayılan: light)
    const mevcutTema = localStorage.getItem('tema') || 'light';
    
    document.documentElement.setAttribute('data-theme', mevcutTema);
    document.body.setAttribute('data-theme', mevcutTema);

    // Açılışta ve tema geçişlerinde ampul simgelerini güncelle
    function ampulleriGuncelle(tema) {
        if (gunduzAmpulu && geceAmpulu) {
            // 💡 Tema grubuna göre doğru görselleri yüklüyoruz
            if (tema === 'blue' || tema === 'blue-dark') {
                gunduzAmpulu.src = "/static/mavi_gunduz_ampul.png";
                geceAmpulu.src = "/static/mavi_gece_ampul.png";
            } else {
                // Pembe temalarda orijinal pembe ampuller aktif kalır
                gunduzAmpulu.src = "/static/modgunduz.png";
                geceAmpulu.src = "/static/modgece.png";
            }

            // Görünürlük ayarı: Gece temalarındaysak sadece kapalı ampul görünür
            if (tema === 'dark' || tema === 'blue-dark') {
                gunduzAmpulu.style.display = 'none';
                geceAmpulu.style.display = 'block';
            } else {
                gunduzAmpulu.style.display = 'block';
                geceAmpulu.style.display = 'none';
            }
        }
    }
    ampulleriGuncelle(mevcutTema);

    // Açılışta tema butonlarının aktiflik durumunu güncelle
    temaButonlari.forEach(btn => {
        if (btn.getAttribute('data-tema') === mevcutTema) {
            btn.classList.add('aktif-tema');
        } else {
            btn.classList.remove('aktif-tema');
        }
    });

    // Tema Değiştirme Fonksiyonu
    function temayiUygulaVeKaydet(yeniTema) {
        document.documentElement.setAttribute('data-theme', yeniTema);
        document.body.setAttribute('data-theme', yeniTema);
        localStorage.setItem('tema', yeniTema);
        
        ampulleriGuncelle(yeniTema);

        temaButonlari.forEach(btn => {
            if (btn.getAttribute('data-tema') === yeniTema) {
                btn.classList.add('aktif-tema');
            } else {
                btn.classList.remove('aktif-tema');
            }
        });
    }

    if (buton) {
        buton.addEventListener('click', function(e) {
            e.preventDefault();
            const suAnkiMod = document.documentElement.getAttribute('data-theme') || 'light';
            let yeniMod = 'light';
            
            if (suAnkiMod === 'blue') {
                yeniMod = 'blue-dark';
            } else if (suAnkiMod === 'blue-dark') {
                yeniMod = 'blue';
            } else {
                yeniMod = (suAnkiMod === 'dark') ? 'light' : 'dark';
            }
            
            temayiUygulaVeKaydet(yeniMod);
        });
    }

    temaButonlari.forEach(buton => {
        buton.addEventListener('click', function() {
            const secilenTema = this.getAttribute('data-tema');
            if (secilenTema) {
                temayiUygulaVeKaydet(secilenTema);
            }
        });
    });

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

    // ==========================================
    // 4. HAMBURGER VE PROFİL BUTONLARININ BAĞLANMASI
    // ==========================================
    const menuBtn = document.getElementById('menuacbtn');
    if (menuBtn) {
        menuBtn.onclick = (e) => { 
            e.stopPropagation(); 
            menuAcKapat();
        };
    }
    
    const adminMenuBtn = document.getElementById('adminMenuBtn');
    if (adminMenuBtn) {
        adminMenuBtn.onclick = (e) => {
            e.stopPropagation();
            menuAcKapat();
        };
    }

    const girisFormu = document.getElementById("girisFormu");
    const girisKutusu = document.getElementById("girisKutusu");
    const ozelUyari = document.getElementById("ozelUyariKutusu");
    const uyariMetni = document.getElementById("uyariMetni");

    if (girisFormu && girisKutusu && ozelUyari) {
        girisFormu.addEventListener("submit", function(event) {
            const emailInput = document.getElementById("emailInput").value.trim();
            const sifreInput = document.getElementById("sifreInput").value.trim();
            
            if (emailInput === "" || sifreInput === "") {
                event.preventDefault();

                if (emailInput === "" && sifreInput === "") {
                    uyariMetni.innerText = "Lütfen e-posta ve şifre alanlarını doldur! 🎀";
                } else if (emailInput === "") {
                    uyariMetni.innerText = "E-posta adresini yazmayı unuttun! ✉️";
                } else {
                    uyariMetni.innerText = "Şifreni girmelisin! 🔐";
                }
                
                ozelUyari.style.display = "block";

                girisKutusu.classList.remove("kutu-titre");
                void girisKutusu.offsetWidth; 
                girisKutusu.classList.add("kutu-titre");
                
                setTimeout(() => {
                    girisKutusu.classList.remove("kutu-titre");
                }, 400);
            }
        });
    }

    // ==========================================
    // 5. TAM EKRAN PROFİL VE AKORDEON PANEL YÖNETİMİ
    // ==========================================
    const profilBtn = document.getElementById('profil-btn');
    const tamEkranPanel = document.getElementById('tam-ekran-profil');
    const panelKapatBtn = document.getElementById('panelKapatBtn');

    if (profilBtn && tamEkranPanel) {
        profilBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            tamEkranPanel.style.display = 'block';
            document.body.style.overflow = 'hidden'; 
        });
    }

    if (panelKapatBtn && tamEkranPanel) {
        panelKapatBtn.addEventListener('click', () => {
            tamEkranPanel.style.display = 'none';
            document.body.style.overflow = 'auto'; 
        });
    }

    const profilAkordeonBasliklar = document.querySelectorAll('.profil-akordeon-baslik');
    profilAkordeonBasliklar.forEach(baslik => {
        baslik.addEventListener('click', function() {
            const icerik = this.nextElementSibling;
            
            profilAkordeonBasliklar.forEach(digerBaslik => {
                if (digerBaslik !== baslik) {
                    digerBaslik.classList.remove('aktif');
                    if (digerBaslik.nextElementSibling) {
                        digerBaslik.nextElementSibling.style.display = 'none';
                    }
                }
            });
            
            this.classList.toggle('aktif');
            if (icerik) {
                if (icerik.style.display === 'block') {
                    icerik.style.display = 'none';
                } else {
                    icerik.style.display = 'block';
                }
            }
        });
    });

    const avatarlar = document.querySelectorAll('.sistem-avatar');
    avatarlar.forEach(avatar => {
        avatar.addEventListener('click', function() {
            avatarlar.forEach(av => av.classList.remove('aktif-avatar'));
            this.classList.add('aktif-avatar');
        });
    });
});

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

function menuAcKapat() { 
    let adminYanMenu = document.getElementById('adminYanMenu');
    let yanMenu = document.getElementById('yanMenu');
    
    if (adminYanMenu) adminYanMenu.classList.toggle('aktif'); 
    if (yanMenu) yanMenu.classList.toggle('aktif'); 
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

// ==========================================
// 10. SİTE AYARLARI FONKSİYONLARI
// ==========================================
function siteYaziBoyutuAyarla(boyut) {
    const paragraflar = document.querySelectorAll('p, #okuma-metin, .sss-cevap');
    
    paragraflar.forEach(p => {
        if (boyut === 'kucuk') {
            p.style.fontSize = '14px';
        } else if (boyut === 'normal') {
            p.style.fontSize = '18px';
        } else if (boyut === 'buyuk') {
            p.style.fontSize = '22px';
        }
    });

    const butonlar = event.target.parentElement.querySelectorAll('button');
    butonlar.forEach(btn => btn.style.backgroundColor = '#6d1b47');
    event.target.style.backgroundColor = '#8c235c';
}

function sssAcKapat(buton) {
    const cevapAlani = buton.nextElementSibling;
    const isaret = buton.querySelector('span:last-child');

    if (cevapAlani.style.display === "none" || cevapAlani.style.display === "") {
        cevapAlani.style.display = "block";
        isaret.innerText = "−";
        buton.style.color = "#ff3399";
    } else {
        cevapAlani.style.display = "none";
        isaret.innerText = "+";
        buton.style.color = "#8c235c";
    }
}

function ayarlarPaneliniAcKapat() {
    const panel = document.getElementById("sagAyarlarPaneli");
    if (panel) {
        panel.classList.toggle("panel-aktif");
    }
}

function ayarlarAkordeonTetikle(buton) {
    const icerik = buton.nextElementSibling;
    const tumKutular = buton.parentElement.parentElement.querySelectorAll('.akordeon-icerik');
    const tumBasliklar = buton.parentElement.parentElement.querySelectorAll('.akordeon-baslik');

    tumKutular.forEach((kutu) => {
        if (kutu !== icerik && kutu.style.display === "block") {
            kutu.style.display = "none";
        }
    });
    tumBasliklar.forEach((baslik) => {
        if (baslik !== buton) {
            baslik.classList.remove('aktif');
        }
    });

    if (icerik.style.display === "block") {
        icerik.style.display = "none";
        buton.classList.remove('aktif');
    } else {
        icerik.style.display = "block";
        buton.classList.add('aktif');
    }
}