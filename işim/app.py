from flask import Flask, render_template, request, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os

app = Flask(__name__)
app.secret_key = "sinemin_gizli_anahtari"

# 💾 VERİTABANI AYARLARI
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'sinem_db.sqlite3')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class Yazi(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    tur = db.Column(db.String(50), nullable=False)
    baslik = db.Column(db.String(200), nullable=False)
    icerik = db.Column(db.Text, nullable=False)
    tarih = db.Column(db.DateTime, default=datetime.utcnow)

class Proje(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    baslik = db.Column(db.String(200), nullable=False)
    icerik = db.Column(db.Text, nullable=False)
    tarih = db.Column(db.DateTime, default=datetime.utcnow)

kullanicilar = {
    "yazilimveyazilar@gmail.com": "kurucu123"
}

# 🚀 ANA SAYFA VE ADMİN'E VERİLERİ ÇEKİYORUZ 🚀
@app.route('/')
def ana_sayfa():
    # En son eklenen en üstte görünsün diye order_by(desc()) yapıyoruz
    tum_yazilar = Yazi.query.order_by(Yazi.id.desc()).all()
    tum_projeler = Proje.query.order_by(Proje.id.desc()).all()
    return render_template('index.html', yazilar=tum_yazilar, projeler=tum_projeler)

@app.route('/admin')
def admin_paneli():
    tum_yazilar = Yazi.query.order_by(Yazi.id.desc()).all()
    tum_projeler = Proje.query.order_by(Proje.id.desc()).all()
    return render_template('admin.html', yazilar=tum_yazilar, projeler=tum_projeler)

@app.route('/giris', methods=['GET', 'POST'])
def giris():
    if request.method == 'POST':
        email = request.form.get('email')
        sifre = request.form.get('sifre')
        if email in kullanicilar and kullanicilar[email] == sifre:
            return redirect(url_for('admin_paneli'))
        else:
            return render_template('giris.html', hata="Şifre hatalı! ✨")
    return render_template('giris.html')
@app.route('/kayit', methods=['GET', 'POST'])
def kayit():
    if request.method == 'POST':
        # Kullanıcı kayıt ol butonuna basarsa şimdilik giriş sayfasına atsın
        return redirect(url_for('giris'))
    
    return render_template('kayit.html')

@app.route('/yazi-ekle', methods=['POST'])
def yazi_ekle():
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

if __name__ == '__main__':
    with app.app_context():
        db.create_all() 
    app.run(debug=True)