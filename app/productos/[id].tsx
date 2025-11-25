// Archivo: app/productos/[id].tsx
// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import api from '../../src/api/api';

export default function ProductosScreen() {
  const { id, nombre } = useLocalSearchParams(); // ID de la categoría
  const router = useRouter();
  
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
        cargarProductos(id);
    }
  }, [id]);

  const cargarProductos = async (categoriaId) => {
    try {
      // GET /api/productos/categoria/{id}
      const response = await api.get(`/productos/categoria/${categoriaId}`);
      setProductos(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderProducto = ({ item }) => (
    <TouchableOpacity 
      style={styles.itemContainer}
      onPress={() => {
        // AQUÍ CONECTAMOS CON TU CARPETA 'detalle'
        router.push({
            pathname: "/detalle/[id]",
            params: { 
                id: item.id, 
                nombre: item.nombre, 
                unidad: item.unidadMedida 
            }
        });
      }}
    >
      <View style={styles.infoContainer}>
        <Ionicons name="cube-outline" size={24} color="#4CAF50" />
        <View style={{marginLeft: 10}}>
            <Text style={styles.prodName}>{item.nombre}</Text>
            <Text style={styles.prodDetail}>Unidad: {item.unidadMedida}</Text>
        </View>
      </View>
      
      <Ionicons name="chevron-forward" size={20} color="#ccc" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Pone el título de la categoría arriba */}
      <Stack.Screen options={{ title: nombre || 'Productos' }} />

      {loading ? (
        <ActivityIndicator size="large" color="#4CAF50" style={{marginTop: 50}} />
      ) : productos.length === 0 ? (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay productos aquí aún.</Text>
        </View>
      ) : (
        <FlatList
          data={productos}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderProducto}
          contentContainerStyle={{ padding: 15 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    // Sombrita suave
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prodName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  prodDetail: {
    fontSize: 13,
    color: '#888',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
  }
});