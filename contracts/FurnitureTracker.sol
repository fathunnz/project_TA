// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract FurnitureTracker {
    // Struktur data untuk menyimpan info mebel
    struct Furniture {
        string name;
        string status;
        uint256 timestamp;
    }

    // Mapping untuk menghubungkan ID Produk (angka) dengan data Furniture
    mapping(uint256 => Furniture) public items;

    // Fungsi untuk mencatat atau mengubah status furniture
    function setStatus(uint256 _id, string memory _name, string memory _status) public {
        items[_id] = Furniture(_name, _status, block.timestamp);
    }

    // Fungsi untuk mengambil data furniture berdasarkan ID
    function getStatus(uint256 _id) public view returns (string memory, string memory, uint256) {
        Furniture memory item = items[_id];
        return (item.name, item.status, item.timestamp);
    }
}