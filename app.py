from flask import Flask, render_template, request, redirect, url_for, session, flash
from datetime import datetime
import os
from sqlalchemy import or_

# Modellerimizi harici dosyadan çağırıyoruz
from models import db, Yazi, Proje, Kullanici

app = Flask(__name__)
app.secret_key = "hello_kitty_gizli_anahtar"

# 💾 MICROSOFT SQL SERVER BAĞLANTI AYARLARI (GÜNCEL)
# SQL Server Management Studio'ya girdiğin o "Windows Authentication" modunu taklit eder.
# Satırı bölmeden, tek parça halinde ve başında ekstra boşluk olmadan yapıştır:
app.config['SQLALCHEMY_DATABASE_URI'] = "mssql+pyodbc://@DESKTOP-1HJGSC0/kullanici?driver=ODBC+Driver+17+for+SQL+Server&trusted_connection=yes&TrustServerCertificate=yes"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Veritabanını Flask'a bağlıyoruz
db.init_app(app)

# ==========================================
# 🚀 ROTALAR VE OTURUM YÖNETİMİ
# ==========================================

@app.route('/')
def ana_sayfa():
    tum_yazilar = Yazi.query.order_by(Yazi.id.desc()).all()
    tum_projeler = Proje.query.order_by(Proje.id.desc()).all()
    return render_template('index.html', yazilar=tum_yazilar, projeler=tum_projeler)

@app.route('/giris', methods=['GET', 'POST'])
def giris():
    if request.method == 'POST':
        giris_kimligi = request.form.get('email')
        sifre = request.form.get('sifre')
        
        # Veritabanında girilen bilgiye uyan e-posta VEYA kullanıcı adı var mı diye bakıyoruz
       # Sarı hatayı yok eden temiz resmi yöntem:
        kullanici = Kullanici.query.filter(
            or_(Kullanici.email == giris_kimligi, Kullanici.isim == giris_kimligi)
        ).first()
        
        if kullanici and kullanici.sifre == sifre:
            session['kullanici_email'] = kullanici.email
            session['rol'] = kullanici.rol
            session['isim'] = kullanici.isim
            
            if session['rol'] == 'admin':
                return redirect(url_for('admin_paneli'))
            return redirect(url_for('ana_sayfa'))
        else:
            flash('Kullanıcı adı/E-posta veya şifre hatalı! 🌸', 'hata')
            return redirect(url_for('giris'))
            
    return render_template('giris.html')

@app.route('/admin')
def admin_paneli():
    if 'kullanici_email' not in session or session.get('rol') != 'admin':
        return redirect(url_for('giris'))
        
    tum_yazilar = Yazi.query.order_by(Yazi.id.desc()).all()
    tum_projeler = Proje.query.order_by(Proje.id.desc()).all()
    return render_template('admin.html', yazilar=tum_yazilar, projeler=tum_projeler)

@app.route('/yazi-ekle', methods=['POST'])
def yazi_ekle():
    if 'kullanici_email' not in session or session.get('rol') != 'admin':
        return redirect(url_for('giris'))

    if request.method == 'POST':
        gelen_tur = request.form.get('tur')
        gelen_baslik = request.form.get('baslik')
        gelen_icerik = request.form.get('icerik')

        if gelen_tur == 'proje':
            yeni_proje = Proje(baslik=gelen_baslik, icerik=gelen_icerik)
            db.session.add(yeni_proje)
        else:
            yeni_yazi = Yazi(tur=gelen_tur, baslik=gelen_baslik, icerik=gelen_icerik)
            db.session.add(yeni_yazi)
        
        db.session.commit()
        return redirect(url_for('admin_paneli'))

@app.route('/cikis')
def cikis():
    session.clear() 
    return redirect(url_for('ana_sayfa'))

@app.route('/kayit', methods=['GET', 'POST'])
def kayit():
    if request.method == 'POST':
        email = request.form.get('email')
        isim = request.form.get('isim')
        sifre = request.form.get('sifre')
        
        mevcut_kullanici = Kullanici.query.filter_by(email=email).first()
        
        if mevcut_kullanici:
            flash("Bu e-posta adresiyle kayıtlı bir kullanıcı zaten var! 🌸", "hata")
            return redirect(url_for('kayit'))
        
        yeni_kullanici = Kullanici(email=email, isim=isim, sifre=sifre, rol='user')
        db.session.add(yeni_kullanici)
        db.session.commit() 
        
        flash("Başarıyla kayıt oldun! Şimdi giriş yapabilirsin. ✨", "basari")
        return redirect(url_for('giris'))
    
    return render_template('kayit.html')

@app.route('/sifremi-unuttum')
def sifremi_unuttum():
    return "Şifre sıfırlama alanı yakında eklenecek! 🎀"

# Projeyi Başlatma Alanı
if __name__ == '__main__':
    with app.app_context():
        db.create_all() # SQL Server içinde tabloları otomatik oluşturur!
        
        # Admin Hesabı Otomatik Oluşturma Kontrolü
        admin_kontrol = Kullanici.query.filter_by(email="yazilimveyazilar@gmail.com").first()
        if not admin_kontrol:
            sinem_admin = Kullanici(email="yazilimveyazilar@gmail.com", sifre="kurucu123", rol="admin", isim="Sinem")
            db.session.add(sinem_admin)
            db.session.commit()
            
    app.run(debug=True)