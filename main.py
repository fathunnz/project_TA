from fastapi import FastAPI, HTTPException
from web3 import Web3
import json
import os
from ai_engine import prediksi_penjualan_bulan_depan
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="Sistem Integrasi Nizar Mebel - Blockchain Edition")


# Tambahkan ini di bawah app = FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/ar-view", response_class=HTMLResponse)
async def ar_view():
    with open("templates/index.html", "r") as f:
        html_content = f.read()
    return HTMLResponse(content=html_content)

# 1. Konfigurasi Blockchain
ganache_url = "http://127.0.0.1:7545"
w3 = Web3(Web3.HTTPProvider(ganache_url))

# MASUKKAN ALAMAT KONTRAK ANDA DI SINI
contract_address = "0x026B55B6b87Bf47eD9080AF56110E7D0b7a85718" # <-- Ganti dengan alamat dari terminal

# 2. Fungsi untuk mengambil ABI dari folder build
def get_contract():
    # Mengambil file JSON hasil compile Truffle
    path_to_json = os.path.join(os.getcwd(), "build", "contracts", "FurnitureTracker.json")
    try:
        with open(path_to_json) as f:
            contract_json = json.load(f)
            return w3.eth.contract(address=contract_address, abi=contract_json['abi'])
    except Exception as e:
        print(f"Error loading contract: {e}")
        return None

@app.get("/")
def read_root():
    return {
        "status": "Online",
        "blockchain_connected": w3.is_connected(),
        "network": "Ganache (Local)"
    }

# Endpoint untuk mencatat produk baru ke Blockchain
@app.post("/tambah-produk")
def tambah_produk(id_produk: int, nama: str, status: str):
    contract = get_contract()
    if not contract:
        raise HTTPException(status_code=500, detail="Smart Contract tidak ditemukan")

    # Gunakan akun pertama dari Ganache
    account = w3.eth.accounts[0]
    
    # Kirim transaksi ke Blockchain
    tx_hash = contract.functions.setStatus(id_produk, nama, status).transact({'from': account})
    
    # Tunggu konfirmasi
    receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    
    return {
        "message": "Berhasil dicatat di Blockchain!",
        "tx_hash": tx_hash.hex(),
        "block": receipt.blockNumber
    }

# Endpoint untuk mengambil data produk langsung dari Blockchain
@app.get("/cek-produk/{id_produk}")
def get_produk(id_produk: int):
    contract = get_contract()
    if not contract:
        raise HTTPException(status_code=500, detail="Smart Contract tidak ditemukan")
    
    # Memanggil data dari mapping 'items' di Solidity
    data = contract.functions.items(id_produk).call()
    
    # data[0] = name, data[1] = status, data[2] = timestamp
    if not data[0]: # Jika nama kosong berarti produk tidak ada
        raise HTTPException(status_code=404, detail="Produk tidak ditemukan di Blockchain")

    return {
        "id_produk": id_produk,
        "nama_produk": data[0],
        "status": data[1],
        "timestamp": data[2]
    }
@app.get("/ai/prediksi-stok")
def get_prediksi():
    try:
        hasil = prediksi_penjualan_bulan_depan()
        return {
            "target_bulan_depan": hasil,
            "satuan": "unit",
            "rekomendasi": f"Siapkan stok bahan baku untuk {hasil} produk."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    