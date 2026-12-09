
import { useCallback, useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [kategori, setKategori] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const muatData = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const [hasilItem, hasilKategori] = await Promise.all([
        fetch(`${API}/item`),
        fetch(`${API}/kategori`)
      ])

      if (!hasilItem.ok || !hasilKategori.ok) {
        throw new Error('Gagal mengambil data dari server')
      }

      const dataItem = await hasilItem.json()
      const dataKategori = await hasilKategori.json()

      setItems(dataItem)
      setKategori(dataKategori)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    muatData()
  }, [muatData])

  const tambah = async (data) => {
    const response = await fetch(`${API}/item`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      throw new Error('Gagal menambahkan item')
    }

    await muatData()
  }

  const ubah = async (id, data) => {
    const response = await fetch(`${API}/item/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      throw new Error('Gagal memperbarui item')
    }

    await muatData()
  }

  const hapus = async (id) => {
    const response = await fetch(`${API}/item/${id}`, {
      method: 'DELETE'
    })

    if (!response.ok) {
      throw new Error('Gagal menghapus item')
    }

    await muatData()
  }

  return (
    <KoleksiContext.Provider
      value={{
        items,
        kategori,
        loading,
        error,
        tambah,
        ubah,
        hapus,
        muatData
      }}
    >
      {children}
    </KoleksiContext.Provider>
  )
}
