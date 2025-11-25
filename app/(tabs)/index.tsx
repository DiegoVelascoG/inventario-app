// app/(tabs)/index.tsx
// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import api from '../../src/api/api';

export default function HomeScreen() {
  const router = useRouter(); 
  const [categorias, setCategorias] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Cargar Categorías y Alertas al mismo tiempo
  const cargarDatos = async () => {
    try {
      // Ejecutamos ambas peticiones en paralelo para que sea más rápido
      const [resCat, resAlertas] = await Promise.all([
        api.get('/categorias'),
        api.get('/inventario/alertas')
      ]);
      
      setCategorias(resCat.data);
      setAlertas(resAlertas.data);
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Cargar al inicio
  useEffect(() => {
    cargarDatos();
  }, []);

  // Recargar cada vez que volvemos a esta pantalla (por si compraste algo y ya no es alerta)
  useFocusEffect(
    useCallback(() => {
      cargarDatos();
    }, [])
  );

  // Recargar al deslizar hacia abajo
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    cargarDatos();
  }, []);

  // Navegación a productos
  const irACategoria = (categoria) => {
    router.push({
        pathname: "/productos/[id]", 
        params: { id: categoria.id, nombre: categoria.nombre }
    });
  };

  // Render de la Tarjeta de Categoría
  const renderCategoria = ({ item }) => (
    <TouchableOpacity 
      style={[styles.card, { borderLeftColor: item.colorHex || '#4CAF50' }]} 
      onPress={() => irACategoria(item)}
    >
      <View style={styles.iconContainer}>
         <Ionicons name={item.icono || "cube-outline"} size={32} color="#555" />
      </View>
      <Text style={styles.cardTitle}>{item.nombre}</Text>
      <Text style={styles.cardSubtitle}>{item.descripcion || 'Sin descripción'}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Mi Inventario 🏠</Text>
      
      {loading ? (
        <ActivityIndicator size="large" color="#4CAF50" style={{marginTop: 50}} />
      ) : (
        <FlatList
          // Usamos ListHeaderComponent para poner las Alertas ANTES de la cuadrícula
          ListHeaderComponent={
            <>
              {/* --- SECCIÓN DE ALERTAS (Solo si hay) --- */}
              {alertas.length > 0 && (
                <View style={{ marginBottom: 25 }}>
                    <Text style={styles.alertHeader}>⚠️ Por Comprar ({alertas.length})</Text>
                    <FlatList
                        data={alertas}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 15 }}
                        keyExtractor={(item) => item.productoId.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity 
                                style={styles.alertCard}
                                onPress={() => router.push("/productos/agregarStock")}
                            >
                                <View style={styles.alertIconBox}>
                                    <Ionicons name="alert" size={20} color="#D32F2F" />
                                </View>
                                <View>
                                    <Text style={styles.alertTitle}>{item.nombre}</Text>
                                    <Text style={styles.alertSub}>
                                        Tienes: <Text style={{fontWeight:'bold'}}>{item.stockActual}</Text> {item.unidadMedida}
                                    </Text>
                                    <Text style={styles.alertMini}>Mínimo requerido: {item.stockMinimo}</Text>
                                </View>
                            </TouchableOpacity>
                        )}
                    />
                </View>
              )}
            </>
          }
          data={categorias}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderCategoria}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      {/* BOTÓN FLOTANTE (FAB) - ACCESO RÁPIDO A COMPRA */}
      <TouchableOpacity 
          style={styles.fab} 
          onPress={() => router.push("/productos/agregarStock")}
      >
          <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#333',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 80, // Espacio extra abajo para que el botón flotante no tape nada
  },
  row: {
    justifyContent: 'space-between',
  },
  
  // Estilos de Tarjeta Categoría
  card: {
    backgroundColor: 'white',
    width: '48%',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  iconContainer: {
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#888',
  },

  // Estilos de Alertas
  alertHeader: {
    fontSize: 18, 
    fontWeight: 'bold', 
    color: '#D32F2F', 
    paddingHorizontal: 20, 
    marginBottom: 10 
  },
  alertCard: {
    backgroundColor: '#FFEBEE', 
    padding: 12,
    borderRadius: 12,
    marginRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFCDD2',
    minWidth: 200,
    maxWidth: 250
  },
  alertIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFCDD2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#B71C1C',
    marginBottom: 2
  },
  alertSub: {
    fontSize: 13,
    color: '#D32F2F'
  },
  alertMini: {
    fontSize: 11,
    color: '#E57373',
    marginTop: 2
  },

  // Botón Flotante
  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    backgroundColor: '#4CAF50',
    borderRadius: 30,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
  }
});