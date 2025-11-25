// @ts-nocheck
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import api from '../../src/api/api';

export default function ProductDetailScreen() {
  const { id, nombre, unidad } = useLocalSearchParams(); // Recibimos datos del producto
  const router = useRouter();
  
  const [cantidad, setCantidad] = useState("1"); // Por defecto consumes 1
  const [loading, setLoading] = useState(false);

  const handleConsumir = async () => {
    if (!cantidad || isNaN(cantidad) || Number(cantidad) <= 0) {
      Alert.alert("Error", "Por favor ingresa una cantidad válida");
      return;
    }

    setLoading(true);
    try {
      // Llamamos a tu Backend: /api/inventario/consumir
      // El body espera: { "productoId": X, "cantidad": Y }
      await api.post('/inventario/consumir', {
        productoId: id,
        cantidad: Number(cantidad)
      });

      Alert.alert("¡Éxito! ✅", `Se han descontado ${cantidad} ${unidad || 'unidades'} del inventario.`, [
        { text: "OK", onPress: () => router.back() } // Regresa a la lista
      ]);

    } catch (error) {
      console.error(error);
      // Si el backend dice "No hay stock", aquí lo mostramos
      const mensaje = error.response?.data || "Ocurrió un error al consumir.";
      Alert.alert("Error ❌", typeof mensaje === 'string' ? mensaje : "Fallo de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Ionicons name="cart" size={50} color="#4CAF50" style={{ alignSelf: 'center' }} />
        <Text style={styles.title}>{nombre}</Text>
        <Text style={styles.subtitle}>¿Cuánto vas a consumir hoy?</Text>

        <View style={styles.inputContainer}>
            <TextInput
                style={styles.input}
                value={cantidad}
                onChangeText={setCantidad}
                keyboardType="numeric"
                textAlign="center"
            />
            <Text style={styles.unitText}>{unidad || 'Unidades'}</Text>
        </View>

        <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleConsumir}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator color="#fff" />
            ) : (
                <Text style={styles.buttonText}>CONSUMIR AHORA</Text>
            )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: 'white',
    padding: 30,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  input: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#333',
    borderBottomWidth: 2,
    borderBottomColor: '#4CAF50',
    width: 100,
    paddingBottom: 5,
  },
  unitText: {
    fontSize: 18,
    color: '#888',
    marginLeft: 10,
    marginTop: 10,
  },
  button: {
    backgroundColor: '#FF5722', // Color naranja para acción de "Gastar"
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#FFAB91',
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  }
});