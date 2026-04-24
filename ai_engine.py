import pandas as pd
from sklearn.linear_model import LinearRegression
import numpy as np

def prediksi_penjualan_bulan_depan():
    # 1. Load data
    df = pd.read_csv('data_penjualan.csv')
    
    # 2. Siapkan data X (bulan) dan y (jumlah penjualan)
    X = df[['bulan']].values
    y = df['penjualan'].values
    
    # 3. Latih model AI sederhana
    model = LinearRegression()
    model.fit(X, y)
    
    # 4. Prediksi untuk bulan ke-11
    bulan_depan = np.array([[11]])
    prediksi = model.predict(bulan_depan)
    
    return round(prediksi[0])

# Tes script
if __name__ == "__main__":
    hasil = prediksi_penjualan_bulan_depan()
    print(f"Prediksi penjualan untuk bulan depan: {hasil} unit")