// Archivo: app/productos/agregarStock.tsx
// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import api from '../../src/api/api';

export default function AddStockScreen() {
  const router = useRouter();
  
  // Estados del formulario
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [cantidad, setCantidad] = useState('');
  const [precio, setPrecio] = useState('');
  const [loading, setLoading] = useState(false);

  // Estados para el modal de selección de producto
  const [modalVisible, setModalVisible] = useState(false);
  const [listaProductos, setListaProductos] = useState([]);
  const [loadingProductos, setLoadingProductos] = useState(false);

  // Cargar productos al abrir el modal
  const cargarProductosParaModal = async () => {
    setLoadingProductos(true);
    try {
      // Usamos el endpoint que trae TODOS los productos
      const response = await api.get('/productos');
      setListaProductos(response.data);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo cargar la lista de productos");
    } finally {
      setLoadingProductos(false);
    }
  };

  useEffect(() => {
    if (modalVisible) {
        cargarProductosParaModal();
    }
  }, [modalVisible]);

  // Función principal: Guardar la Compra
  const handleGuardarCompra = async () => {
    // Validaciones básicas
    if (!productoSeleccionado) return Alert.alert("Falta información", "Selecciona un producto");
    if (!cantidad || isNaN(cantidad) || Number(cantidad) <= 0) return Alert.alert("Error", "Cantidad inválida");
    if (!precio || isNaN(precio) || Number(precio) < 0) return Alert.alert("Error", "Precio inválido");

    setLoading(true);
    try {
      // Fecha de hoy en formato YYYY-MM-DD
      const fechaHoy = new Date().toISOString().split('T')[0];

      // Llamamos al Backend: POST /api/inventario/comprar
      const body = {
        productoId: productoSeleccionado.id,
        cantidad: Number(cantidad),
        precioUnitario: Number(precio),
        fechaCompra: fechaHoy
      };

      await api.post('/inventario/comprar', body);

      Alert.alert("¡Compra Guardada! 🛒", `${cantidad} ${productoSeleccionado.unidadMedida} agregados al inventario.`, [
        { text: "OK", onPress: () => router.back() } // Regresar
      ]);

    } catch (error) {
      console.error(error);
      Alert.alert("Error ❌", "No se pudo guardar la compra.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.headerTitle}>Registrar Compra 🛒</Text>

      {/* SELECTOR DE PRODUCTO */}
      <Text style={styles.label}>Producto:</Text>
      <TouchableOpacity 
        style={styles.selectorBox} 
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.selectorText}>
            {productoSeleccionado ? productoSeleccionado.nombre : "Selecciona un producto..."}
        </Text>
        <Ionicons name="chevron-down" size={24} color="#666" />
      </TouchableOpacity>

      {/* INPUT CANTIDAD */}
      <Text style={styles.label}>Cantidad ({productoSeleccionado?.unidadMedida || 'Unidades'}):</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: 5"
        keyboardType="numeric"
        value={cantidad}
        onChangeText={setCantidad}
      />

      {/* INPUT PRECIO */}
      <Text style={styles.label}>Precio Unitario ($):</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej: 25.50"
        keyboardType="numeric"
        value={precio}
        onChangeText={setPrecio}
      />
      <Text style={styles.hintText}>* Precio por cada {productoSeleccionado?.unidadMedida || 'unidad'}</Text>

      {/* BOTÓN GUARDAR */}
      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleGuardarCompra}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>GUARDAR COMPRA</Text>}
      </TouchableOpacity>


      {/* --- MODAL PARA SELECCIONAR PRODUCTO --- */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Selecciona Producto</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={30} color="#333" />
                </TouchableOpacity>
            </View>
            
            {loadingProductos ? (
                <ActivityIndicator size="large" color="#4CAF50" style={{marginTop: 50}} />
            ) : (
                <FlatList
                    data={listaProductos}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                        <TouchableOpacity 
                            style={styles.modalItem}
                            onPress={() => {
                                setProductoSeleccionado(item);
                                setModalVisible(false);
                            }}
                        >
                            <Ionicons name="cube-outline" size={24} color="#666" />
                            <Text style={styles.modalItemText}>{item.nombre}</Text>
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
      </Modal>

    </ScrollView>
  );
}

// ESTILOS (Misma línea de diseño limpia)
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F2F2F7',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
    marginTop: 15,
  },
  selectorBox: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectorText: {
    fontSize: 16,
    color: '#333',
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    fontSize: 18,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  hintText: {
    fontSize: 12,
    color: '#888',
    marginTop: 5,
  },
  button: {
    backgroundColor: '#4CAF50', // Verde para "Agregar"
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 40,
  },
  buttonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },

  // Estilos del Modal
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 50,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalItemText: {
    fontSize: 18,
    marginLeft: 15,
  }
});