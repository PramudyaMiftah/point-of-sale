import { useEffect, useState } from 'react';
import {
  Container, Row, Col, Card,
  Form, Button, Table,
  Toast, ToastContainer
} from 'react-bootstrap';

// Definisikan state awal untuk form agar mudah di-reset
const initialFormState = {
  name: '',
  description: '',
  price: '',
  category: '',
  releaseDate: '',
  stock: 50, // Nilai default untuk slider
  isActive: true, // Nilai default untuk switch
};

export default function App() {
  // State untuk daftar produk, coba ambil dari localStorage dulu
  const [products, setProducts] = useState(() => {
    const savedProducts = localStorage.getItem('products');
    return savedProducts ? JSON.parse(savedProducts) : [];
  });

  // State untuk data form, menggunakan satu objek
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);

  // State untuk notifikasi Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVariant, setToastVariant] = useState('success'); // 'success' | 'danger'

  // useEffect untuk menyimpan data ke localStorage setiap kali state 'products' berubah
  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  // Fungsi untuk validasi semua input form
  const validate = () => {
    const newErrors = {};
    const { name, description, price, category, releaseDate } = formData;

    // 1. Validasi Nama Produk
    if (!name.trim()) newErrors.name = 'Nama Produk wajib diisi.';
    else if (name.trim().length > 100) newErrors.name = 'Maksimal 100 karakter.';

    // 2. Validasi Deskripsi
    if (description.trim().length > 0 && description.trim().length < 20) {
      newErrors.description = 'Minimal 20 karakter jika diisi.';
    }

    // 3. Validasi Harga
    if (!price) newErrors.price = 'Harga wajib diisi.';
    else if (isNaN(price) || Number(price) <= 0) newErrors.price = 'Harga harus angka dan lebih dari 0.';

    // 4. Validasi Kategori
    if (!category) newErrors.category = 'Kategori wajib dipilih.';

    // 5. Validasi Tanggal Rilis
    if (!releaseDate) {
      newErrors.releaseDate = 'Tanggal Rilis wajib diisi.';
    } else {
      const today = new Date();
      const selectedDate = new Date(releaseDate);
      // Reset waktu ke 00:00:00 untuk perbandingan tanggal yang adil
      today.setHours(0, 0, 0, 0);
      if (selectedDate > today) {
        newErrors.releaseDate = 'Tanggal tidak boleh di masa depan.';
      }
    }

    return newErrors;
  };

  const resetForm = () => {
    setFormData(initialFormState);
    setErrors({});
    setEditingId(null);
  };

  const showToastMsg = (message, variant = 'success') => {
    setToastMessage(message);
    setToastVariant(variant);
    setShowToast(true);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    // Handle checkbox/switch secara khusus
    const val = type === 'checkbox' ? checked : value;

    setFormData(prev => ({ ...prev, [name]: val }));

    // Hapus error untuk field yang sedang diedit
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      showToastMsg('Periksa kembali input Anda, ada data yang tidak valid.', 'danger');
      return;
    }

    // Jika sedang tidak mengedit (menambah data baru)
    if (editingId === null) {
      const newProduct = {
        id: Date.now(),
        ...formData,
        price: Number(formData.price), // Pastikan harga adalah angka
        stock: Number(formData.stock), // Pastikan stok adalah angka
      };
      setProducts(prev => [newProduct, ...prev]);
      showToastMsg('Produk berhasil ditambahkan.', 'success');
    } else {
      // Jika sedang mengedit
      setProducts(prev =>
        prev.map(p =>
          p.id === editingId ? { ...p, ...formData, price: Number(formData.price), stock: Number(formData.stock) } : p
        )
      );
      showToastMsg('Produk berhasil diperbarui.', 'success');
    }
    resetForm();
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData(product); // Isi form dengan data produk yang akan diedit
    setErrors({});
    window.scrollTo(0, 0); // Scroll ke atas untuk melihat form edit
  };

  const handleDelete = (id) => {
    const target = products.find(p => p.id === id);
    if (!target) return;

    const ok = window.confirm(`Apakah Anda yakin ingin menghapus produk "${target.name}"?`);
    if (!ok) return;

    setProducts(prev => prev.filter(p => p.id !== id));
    if (editingId === id) resetForm(); // Reset form jika produk yang sedang diedit dihapus
    showToastMsg('Produk berhasil dihapus.', 'success');
  };

  const isEditing = editingId !== null;

  return (
    <Container className="py-5">
      <Row>
        <Col lg={5}>
          <Card className="mb-4 shadow-sm">
            <Card.Header as="h5" className="bg-dark text-white">
              {isEditing ? 'Edit Produk' : 'Tambah Produk Baru'}
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit} noValidate>
                {/* 1. Nama Produk */}
                <Form.Group className="mb-3">
                  <Form.Label>Nama Produk</Form.Label>
                  <Form.Control
                    type="text" name="name"
                    value={formData.name} onChange={handleInputChange}
                    isInvalid={!!errors.name} maxLength={100}
                    placeholder="Contoh: Smartphone Super Canggih"
                  />
                  <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
                </Form.Group>

                {/* 2. Deskripsi */}
                <Form.Group className="mb-3">
                  <Form.Label>Deskripsi</Form.Label>
                  <Form.Control
                    as="textarea" rows={3} name="description"
                    value={formData.description} onChange={handleInputChange}
                    isInvalid={!!errors.description}
                    placeholder="Jelaskan detail produk (minimal 20 karakter jika diisi)"
                  />
                  <Form.Control.Feedback type="invalid">{errors.description}</Form.Control.Feedback>
                </Form.Group>

                {/* 3. Harga */}
                <Form.Group className="mb-3">
                  <Form.Label>Harga</Form.Label>
                  <Form.Control
                    type="number" name="price"
                    value={formData.price} onChange={handleInputChange}
                    isInvalid={!!errors.price} min="0"
                    placeholder="Contoh: 5000000"
                  />
                  <Form.Control.Feedback type="invalid">{errors.price}</Form.Control.Feedback>
                </Form.Group>

                {/* 4. Kategori */}
                <Form.Group className="mb-3">
                  <Form.Label>Kategori</Form.Label>
                  <Form.Select
                    name="category"
                    value={formData.category} onChange={handleInputChange}
                    isInvalid={!!errors.category}
                  >
                    <option value="">-- Pilih Kategori --</option>
                    <option value="Elektronik">Elektronik</option>
                    <option value="Pakaian">Pakaian</option>
                    <option value="Makanan">Makanan</option>
                    <option value="Otomotif">Otomotif</option>
                    <option value="Kecantikan">Kecantikan</option>
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">{errors.category}</Form.Control.Feedback>
                </Form.Group>

                {/* 5. Tanggal Rilis */}
                <Form.Group className="mb-3">
                  <Form.Label>Tanggal Rilis</Form.Label>
                  <Form.Control
                    type="date" name="releaseDate"
                    value={formData.releaseDate} onChange={handleInputChange}
                    isInvalid={!!errors.releaseDate}
                  />
                  <Form.Control.Feedback type="invalid">{errors.releaseDate}</Form.Control.Feedback>
                </Form.Group>

                {/* 6. Stok Tersedia */}
                <Form.Group className="mb-3">
                  <Form.Label>Stok Tersedia: <strong>{formData.stock}</strong></Form.Label>
                  <Form.Range
                    name="stock"
                    value={formData.stock} onChange={handleInputChange}
                    min="0" max="1000" step="10"
                  />
                </Form.Group>

                {/* 7. Produk Aktif */}
                <Form.Group className="mb-3">
                  <Form.Check
                    type="switch"
                    id="product-active-switch"
                    label="Produk Aktif (Tampilkan di Toko)"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                  />
                </Form.Group>

                <div className="d-flex gap-2 mt-4">
                  <Button type="submit" variant={isEditing ? 'primary' : 'success'}>
                    {isEditing ? 'Simpan Perubahan' : 'Tambah Produk'}
                  </Button>
                  {isEditing && (
                    <Button type="button" variant="secondary" onClick={resetForm}>
                      Batal
                    </Button>
                  )}
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={7}>
          <Card className="shadow-sm">
            <Card.Header as="h5" className="bg-dark text-white">Daftar Produk</Card.Header>
            <Card.Body className="p-0">
              <div className="table-responsive">
                <Table striped bordered hover className="mb-0">
                  <thead>
                    <tr>
                      <th className="text-center" style={{ width: '5%' }}>#</th>
                      <th>Nama & Kategori</th>
                      <th>Harga</th>
                      <th>Stok</th>
                      <th>Aktif</th>
                      <th className="text-center" style={{ width: '15%' }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-4 text-muted">
                          Belum ada data produk. Silakan tambahkan.
                        </td>
                      </tr>
                    ) : (
                      products.map((product, idx) => (
                        <tr key={product.id}>
                          <td className="text-center">{idx + 1}</td>
                          <td>
                            <strong>{product.name}</strong><br />
                            <small className="text-muted">{product.category}</small>
                          </td>
                          <td>
                            {new Intl.NumberFormat('id-ID', {
                              style: 'currency',
                              currency: 'IDR',
                              minimumFractionDigits: 0
                            }).format(product.price)}
                          </td>
                          <td>{product.stock}</td>
                          <td>{product.isActive ? 'Ya' : 'Tidak'}</td>
                          <td className="text-center">
                            <div className="d-flex justify-content-center gap-2">
                              <Button size="sm" variant="warning" onClick={() => handleEdit(product)}>
                                Edit
                              </Button>
                              <Button size="sm" variant="danger" onClick={() => handleDelete(product.id)}>
                                Hapus
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Toast Notification */}
      <ToastContainer position="top-end" className="p-3" style={{ zIndex: 1050 }}>
        <Toast
          onClose={() => setShowToast(false)}
          show={showToast}
          delay={3000}
          autohide
          bg={toastVariant}
        >
          <Toast.Header closeButton>
            <strong className="me-auto">Notifikasi</strong>
            <small>Baru saja</small>
          </Toast.Header>
          <Toast.Body className={toastVariant === 'danger' ? 'text-white' : ''}>
            {toastMessage}
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  );
}