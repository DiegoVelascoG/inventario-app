// app/(tabs)/admin.tsx
// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router'; // <--- 1. IMPORTANTE: Importamos esto
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import api from '../../src/api/api';

export default function AdminScreen() {
  const router = useRouter(); // <--- 2. IMPORTANTE: Inicializamos el router aquí
  const [activeTab, setActiveTab] = useState('producto');
  const [loading, setLoading] = useState(false);

  // --- ESTADOS PARA CATEGORÍA ---
  const [catNombre, setCatNombre] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // --- ESTADOS PARA PRODUCTO ---
  const [prodNombre, setProdNombre] = useState('');
  const [prodUnidad, setProdUnidad] = useState('UNIDADES'); 
  const [prodMinimo, setProdMinimo] = useState('1');
  const [prodCatId, setProdCatId] = useState(null);
  
  const [categorias, setCategorias] = useState([]);

  // LISTA FIJA DE OPCIONES DE UNIDAD
  const opcionesUnidad = ['UNIDADES', 'LITROS', 'KILOS', 'GRAMOS', 'MILILITROS'];

  const cargarCategorias = async () => {
    try {
      const res = await api.get('/categorias');
      setCategorias(res.data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { cargarCategorias(); }, []);

  const crearCategoria = async () => {
    if (!catNombre.trim()) return Alert.alert("Error", "Nombre requerido");
    setLoading(true);
    try {
      await api.post('/categorias', { 
        nombre: catNombre, 
        descripcion: catDesc,
        icono: 'cube', 
        colorHex: '#4CAF50' 
      });
      Alert.alert("Éxito", "Categoría creada");
      setCatNombre(''); setCatDesc('');
      cargarCategorias();
    } catch (e) { Alert.alert("Error", "No se pudo crear"); }
    finally { setLoading(false); }
  };

  const crearProducto = async () => {
    if (!prodNombre.trim()) return Alert.alert("Error", "Nombre requerido");
    if (!prodCatId) return Alert.alert("Error", "Selecciona una categoría");
    
    setLoading(true);
    try {
      await api.post('/productos', {
        nombre: prodNombre,
        unidadMedida: prodUnidad,
        stockMinimo: Number(prodMinimo),
        categoria: { id: prodCatId }
      });
      Alert.alert("Éxito", "Producto creado correctamente");
      setProdNombre('');
    } catch (e) { Alert.alert("Error", "No se pudo crear producto"); }
    finally { setLoading(false); }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Administración 🛠️</Text>

      {/* BOTÓN GESTIONAR (El que fallaba) */}
      <TouchableOpacity 
        style={styles.manageBtn} 
        onPress={() => router.push('/admin/manager')}
      >
        <Ionicons name="settings-outline" size={20} color="#fff" style={{marginRight: 8}} />
        <Text style={styles.manageBtnText}>Gestionar y Editar Existentes</Text>
      </TouchableOpacity>

      {/* TABS SUPERIORES */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'producto' && styles.tabBtnActive]}
            onPress={() => setActiveTab('producto')}
        >
            <Text style={[styles.tabText, activeTab === 'producto' && styles.tabTextActive]}>Nuevo Producto</Text>
        </TouchableOpacity>
        <TouchableOpacity 
            style={[styles.tabBtn, activeTab === 'categoria' && styles.tabBtnActive]}
            onPress={() => setActiveTab('categoria')}
        >
            <Text style={[styles.tabText, activeTab === 'categoria' && styles.tabTextActive]}>Nueva Categoría</Text>
        </TouchableOpacity>
      </View>

      {/* --- FORMULARIO PRODUCTO --- */}
      {activeTab === 'producto' && (
        <View style={styles.form}>
            <Text style={styles.label}>Nombre del Producto:</Text>
            <TextInput style={styles.input} value={prodNombre} onChangeText={setProdNombre} placeholder="Ej: Jabón Zest" />

            <Text style={styles.label}>Categoría:</Text>
            {/* SCROLL HORIZONTAL CATEGORÍAS */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 5 }}>
                <View style={styles.chipContainerRow}>
                    {categorias.map(cat => (
                        <TouchableOpacity 
                            key={cat.id} 
                            style={[
                                styles.chip, 
                                prodCatId === cat.id && styles.chipActive
                            ]}
                            onPress={() => setProdCatId(cat.id)}
                        >
                            <Ionicons 
                                name={cat.icono || 'cube'} 
                                size={18} 
                                color={prodCatId === cat.id ? '#fff' : '#666'} 
                                style={{marginRight: 6}} 
                            />
                            <Text style={[styles.chipText, prodCatId === cat.id && styles.chipTextActive]}>{cat.nombre}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

            <Text style={styles.label}>Unidad de Medida:</Text>
            {/* SCROLL HORIZONTAL UNIDADES */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 5 }}>
                <View style={styles.chipContainerRow}>
                    {opcionesUnidad.map(opcion => (
                        <TouchableOpacity 
                            key={opcion} 
                            style={[
                                styles.chip, 
                                prodUnidad === opcion && styles.chipActive
                            ]}
                            onPress={() => setProdUnidad(opcion)}
                        >
                            <Text style={[styles.chipText, prodUnidad === opcion && styles.chipTextActive]}>{opcion}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

            <Text style={styles.label}>Stock Mínimo (Alerta):</Text>
            <TextInput style={styles.input} value={prodMinimo} onChangeText={setProdMinimo} keyboardType="numeric" />

            <TouchableOpacity style={styles.saveBtn} onPress={crearProducto} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.saveText}>CREAR PRODUCTO</Text>}
            </TouchableOpacity>
        </View>
      )}

      {/* --- FORMULARIO CATEGORÍA --- */}
      {activeTab === 'categoria' && (
        <View style={styles.form}>
            <Text style={styles.label}>Nombre Categoría:</Text>
            <TextInput style={styles.input} value={catNombre} onChangeText={setCatNombre} placeholder="Ej: Mascotas" />

            <Text style={styles.label}>Descripción:</Text>
            <TextInput style={styles.input} value={catDesc} onChangeText={setCatDesc} placeholder="Comida y juguetes" />

            <TouchableOpacity style={[styles.saveBtn, {backgroundColor: '#2196F3'}]} onPress={crearCategoria} disabled={loading}>
                 {loading ? <ActivityIndicator color="#fff"/> : <Text style={styles.saveText}>CREAR CATEGORÍA</Text>}
            </TouchableOpacity>
        </View>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 50, backgroundColor: '#F5F5F5', flexGrow: 1 },
  header: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  
  // Botón Gestionar (Gris)
  manageBtn: {
    backgroundColor: '#607D8B', 
    padding: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    elevation: 3
  },
  manageBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  },

  // Tabs Superiores
  tabContainer: { flexDirection: 'row', marginBottom: 20, backgroundColor: '#e0e0e0', borderRadius: 10, padding: 4 },
  tabBtn: { flex: 1, padding: 12, alignItems: 'center', borderRadius: 8 },
  tabBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.1, elevation: 2 },
  tabText: { fontWeight: '600', color: '#666' },
  tabTextActive: { color: '#333', fontWeight: 'bold' },
  
  // Formulario
  form: { backgroundColor: '#fff', padding: 20, borderRadius: 15, elevation: 3 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginTop: 15, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#FAFAFA' },
  
  // Estilos CHIPS (Selectores)
  chipContainerRow: { 
    flexDirection: 'row', 
    paddingVertical: 5, 
    paddingRight: 20 
  },
  chip: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    borderRadius: 8, 
    backgroundColor: '#fff', 
    borderWidth: 1, 
    borderColor: '#ccc', 
    marginRight: 10 
  },
  chipActive: { 
    backgroundColor: '#2196F3', // Azul Activo
    borderColor: '#2196F3',
  },
  chipText: { 
    fontSize: 14, 
    color: '#666', 
    fontWeight: '500' 
  },
  chipTextActive: { 
    color: '#fff', 
    fontWeight: 'bold' 
  },

  // Botón Guardar
  saveBtn: { backgroundColor: '#4CAF50', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 25 },
  saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});