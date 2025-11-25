// app/admin/manager.tsx
// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import api from '../../src/api/api';

export default function ManagerScreen() {
  const router = useRouter();
  const [mode, setMode] = useState('producto'); // 'producto' | 'categoria'
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // --- ESTADOS PARA EDICIÓN (MODAL) ---
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  
  // Campos formulario
  const [formNombre, setFormNombre] = useState('');
  const [formDesc, setFormDesc] = useState(''); // Solo cat
  const [formUnidad, setFormUnidad] = useState(''); // Solo prod
  const [formMinimo, setFormMinimo] = useState(''); // Solo prod
  
  // Cargar datos
  const cargarDatos = async () => {
    setLoading(true);
    try {
      const endpoint = mode === 'producto' ? '/productos' : '/categorias';
      const res = await api.get(endpoint);
      setItems(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [mode]);

  // Abrir Modal de Edición
  const abrirEditar = (item) => {
    setEditItem(item);
    setFormNombre(item.nombre);
    
    if (mode === 'categoria') {
        setFormDesc(item.descripcion || '');
    } else {
        setFormUnidad(item.unidadMedida);
        setFormMinimo(item.stockMinimo?.toString() || '1');
    }
    setModalVisible(true);
  };

  // Guardar Cambios (PUT)
  const guardarCambios = async () => {
    try {
      if (mode === 'categoria') {
        await api.put(`/categorias/${editItem.id}`, {
            nombre: formNombre,
            descripcion: formDesc,
            icono: editItem.icono,     // Mantenemos el que tenía
            colorHex: editItem.colorHex // Mantenemos el que tenía
        });
      } else {
        await api.put(`/productos/${editItem.id}`, {
            nombre: formNombre,
            unidadMedida: formUnidad,
            stockMinimo: Number(formMinimo),
            categoria: editItem.categoria // Mantenemos la misma categoría por ahora
        });
      }
      Alert.alert("¡Actualizado!", "Los cambios se han guardado.");
      setModalVisible(false);
      cargarDatos(); // Recargar lista
    } catch (error) {
      Alert.alert("Error", "No se pudo actualizar.");
      console.error(error);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
        <View style={styles.info}>
            <Text style={styles.title}>{item.nombre}</Text>
            <Text style={styles.sub}>
                {mode === 'producto' 
                    ? `${item.unidadMedida} • Mín: ${item.stockMinimo}` 
                    : item.descripcion}
            </Text>
        </View>
        <TouchableOpacity style={styles.editBtn} onPress={() => abrirEditar(item)}>
            <Ionicons name="pencil" size={20} color="white" />
        </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
         <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
         </TouchableOpacity>
         <Text style={styles.headerTitle}>Gestionar {mode === 'producto' ? 'Productos' : 'Categorías'}</Text>
      </View>

      {/* TABS */}
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, mode === 'producto' && styles.tabActive]} onPress={() => setMode('producto')}>
            <Text style={[styles.tabText, mode === 'producto' && styles.tabTextActive]}>Productos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, mode === 'categoria' && styles.tabActive]} onPress={() => setMode('categoria')}>
            <Text style={[styles.tabText, mode === 'categoria' && styles.tabTextActive]}>Categorías</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {/* --- MODAL DE EDICIÓN --- */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Editar {mode === 'producto' ? 'Producto' : 'Categoría'}</Text>
                
                <Text style={styles.label}>Nombre:</Text>
                <TextInput style={styles.input} value={formNombre} onChangeText={setFormNombre} />

                {mode === 'categoria' ? (
                    <>
                        <Text style={styles.label}>Descripción:</Text>
                        <TextInput style={styles.input} value={formDesc} onChangeText={setFormDesc} />
                    </>
                ) : (
                    <>
                         <Text style={styles.label}>Unidad (LITROS, KILOS...):</Text>
                         <TextInput style={styles.input} value={formUnidad} onChangeText={setFormUnidad} />
                         
                         <Text style={styles.label}>Stock Mínimo:</Text>
                         <TextInput style={styles.input} value={formMinimo} onChangeText={setFormMinimo} keyboardType="numeric" />
                    </>
                )}

                <View style={styles.modalButtons}>
                    <TouchableOpacity style={[styles.btn, styles.btnCancel]} onPress={() => setModalVisible(false)}>
                        <Text style={styles.btnText}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, styles.btnSave]} onPress={guardarCambios}>
                        <Text style={[styles.btnText, {color:'white'}]}>Guardar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', padding: 20, paddingTop: 50 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', marginLeft: 15, color: '#333' },
  
  tabs: { flexDirection: 'row', backgroundColor: '#e0e0e0', borderRadius: 10, padding: 4, marginBottom: 15 },
  tab: { flex: 1, padding: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: 'white', elevation: 2 },
  tabText: { color: '#666', fontWeight: '600' },
  tabTextActive: { color: '#333', fontWeight: 'bold' },

  card: { backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 2 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  sub: { fontSize: 12, color: '#666', marginTop: 2 },
  editBtn: { backgroundColor: '#2196F3', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: 'white', borderRadius: 20, padding: 20, elevation: 5 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  label: { fontSize: 14, fontWeight: 'bold', color: '#555', marginTop: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginTop: 5, fontSize: 16 },
  
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25 },
  btn: { flex: 1, padding: 15, borderRadius: 10, alignItems: 'center', marginHorizontal: 5 },
  btnCancel: { backgroundColor: '#eee' },
  btnSave: { backgroundColor: '#4CAF50' },
  btnText: { fontWeight: 'bold' }
});