// app/(tabs)/reportes.tsx
// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router'; // Para recargar al entrar a la tab
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import api from '../../src/api/api';

export default function ReportScreen() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [totalGastado, setTotalGastado] = useState(0);

  // Fecha actual para el reporte
  const hoy = new Date();
  const mesActual = hoy.getMonth() + 1; // JS cuenta meses desde 0
  const anioActual = hoy.getFullYear();

  const cargarReporte = async () => {
    setLoading(true);
    try {
      // Endpoint: /api/reportes/mensual?mes=11&anio=2023
      const res = await api.get(`/reportes/mensual?mes=${mesActual}&anio=${anioActual}`);
      setData(res.data);
      
      // Calcular gasto total localmente (o podrías hacerlo en backend)
      // Nota: El historial nos dice qué se consumió, pero para saber dinero
      // necesitaríamos cruzarlo con el precio del inventario. 
      // Por simplicidad ahora mostraremos CANTIDAD consumida.
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Recargar cada vez que entras a la pestaña
  useFocusEffect(
    useCallback(() => {
      cargarReporte();
    }, [])
  );

  const renderItem = ({ item }) => (
    <View style={styles.card}>
        <View style={styles.iconBox}>
            <Ionicons name="trending-down" size={24} color="#FF5722" />
        </View>
        <View style={{flex: 1}}>
            <Text style={styles.prodName}>{item.inventario?.producto?.nombre || 'Producto'}</Text>
            <Text style={styles.date}>{item.fechaConsumo}</Text>
        </View>
        <View style={{alignItems: 'flex-end'}}>
            <Text style={styles.qty}>-{item.cantidadConsumida}</Text>
            <Text style={styles.unit}>{item.inventario?.producto?.unidadMedida}</Text>
        </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Reporte Mensual 📊</Text>
      <Text style={styles.subHeader}>Noviembre {anioActual}</Text>

      {/* TARJETA RESUMEN */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>Total Ítems Consumidos</Text>
        <Text style={styles.summaryValue}>{data.length}</Text>
        <Text style={styles.summarySub}>registros este mes</Text>
      </View>

      <Text style={styles.listTitle}>Detalle de Consumo:</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#2196F3" style={{marginTop: 30}}/>
      ) : data.length === 0 ? (
        <Text style={styles.empty}>No hay consumo este mes.</Text>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{paddingBottom: 20}}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5', padding: 20, paddingTop: 50 },
  header: { fontSize: 28, fontWeight: 'bold', color: '#333' },
  subHeader: { fontSize: 18, color: '#666', marginBottom: 20 },
  summaryCard: { backgroundColor: '#2196F3', borderRadius: 15, padding: 20, alignItems: 'center', marginBottom: 25, elevation: 5 },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: 'bold' },
  summaryValue: { color: 'white', fontSize: 36, fontWeight: 'bold' },
  summarySub: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  listTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  card: { backgroundColor: 'white', flexDirection: 'row', padding: 15, borderRadius: 12, marginBottom: 10, alignItems: 'center', elevation: 2 },
  iconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFCCBC', alignItems: 'center', justifyContent: 'center', marginRight: 15 },
  prodName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  date: { fontSize: 12, color: '#888' },
  qty: { fontSize: 18, fontWeight: 'bold', color: '#FF5722' },
  unit: { fontSize: 10, color: '#888' },
  empty: { textAlign: 'center', color: '#888', marginTop: 20 }
});