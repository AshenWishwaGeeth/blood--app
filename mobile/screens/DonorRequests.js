import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert, RefreshControl, ActivityIndicator
} from "react-native";
import axios from "axios";
import { useAuth } from "./context/AuthContext";  // Changed from "../context/AuthContext"

export default function DonorRequests() {
  const { user, token } = useAuth();
  // token may be null initially; disabling actions until it's ready prevents broken requests
  const [requests, setRequests] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);

  // Set auth header for all axios requests
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  const loadRequests = async () => {
    try {
      console.log('Loading requests...');
      const res = await axios.get("http://192.168.1.10:5000/api/donor/requests");
      console.log('Requests loaded:', res.data);
      setRequests(res.data);
    } catch (error) {
      console.error('Error loading requests:', error.response?.data || error.message);
      
      let errorMessage = "Failed to load requests";
      if (error.response?.status === 401) {
        errorMessage = "Session expired. Please login again.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  // separate network call from confirmation dialog so we can log and manage state
  const performAccept = async (requestId) => {
    // ensure token header exists
    if (!axios.defaults.headers.common['Authorization']) {
      console.warn('Authorization header missing when accepting request');
    }
    setAcceptingId(requestId);
    try {
      console.log('Accepting request:', requestId);
      const response = await axios.post(
        `http://192.168.1.10:5000/api/donor/accept-request/${requestId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      console.log('Accept response:', response.data);

      // optimistic UI removal
      setRequests(prev => prev.filter(r => r.id !== requestId));

      Alert.alert(
        'Success',
        'Request accepted successfully! The hospital will contact you soon.',
        [{ text: 'OK', onPress: () => loadRequests() }]
      );
    } catch (error) {
      console.error('Error accepting request:', error.response?.status, error.response?.data || error.message);
      let errorMessage = 'Failed to accept request';
      if (error.response) {
        switch (error.response.status) {
          case 400:
            errorMessage = error.response.data?.message || 'Blood type mismatch or request unavailable';
            break;
          case 401:
            errorMessage = 'Session expired. Please login again.';
            break;
          case 403:
            errorMessage = "You don't have permission to accept this request.";
            break;
          case 404:
            errorMessage = 'Request not found or already accepted.';
            break;
          default:
            if (error.response.data?.message) {
              errorMessage = error.response.data.message;
            }
        }
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection.';
      } else {
        errorMessage = error.message;
      }
      Alert.alert('Error', errorMessage);
    } finally {
      setAcceptingId(null);
    }
  };

  // directly perform acceptance; user has already tapped the button
  const acceptRequest = (requestId) => {
    performAccept(requestId);
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'emergency': return '#d32f2f';
      case 'urgent': return '#f57c00';
      default: return '#388e3c';
    }
  };

  const renderRequest = ({ item }) => (
    <View style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <Text style={styles.hospitalName}>{item.hospital_name || 'Hospital'}</Text>
        <View style={[styles.urgencyBadge, { backgroundColor: getUrgencyColor(item.urgency) }]}>
          <Text style={styles.urgencyText}>{item.urgency || 'normal'}</Text>
        </View>
      </View>
      
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Blood Type:</Text>
          <Text style={[styles.value, styles.bloodTypeText]}>{item.blood_type}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Units Needed:</Text>
          <Text style={styles.value}>{item.units}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Patient:</Text>
          <Text style={styles.value}>{item.patient_name || 'Not specified'}</Text>
        </View>
        {item.hospital_address && (
          <Text style={styles.address}>📍 {item.hospital_address}</Text>
        )}
        {item.hospital_phone && (
          <Text style={styles.phone}>📞 {item.hospital_phone}</Text>
        )}
        <Text style={styles.date}>
          Requested: {new Date(item.request_date).toLocaleDateString()}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.acceptButton,
          (acceptingId === item.id || !token) && styles.acceptButtonDisabled
        ]}
        onPress={() => {
          console.log('Accept button pressed for request', item.id);
          acceptRequest(item.id);
        }}
        disabled={acceptingId === item.id || !token}
      >
        {acceptingId === item.id ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.acceptButtonText}>Accept Request</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#d32f2f" />
        <Text style={styles.loadingText}>Loading requests...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={requests}
        renderItem={renderRequest}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={loadRequests}
            colors={["#d32f2f"]}
            tintColor="#d32f2f"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🩸</Text>
            <Text style={styles.emptyTitle}>No Blood Requests</Text>
            <Text style={styles.emptyText}>
              There are no blood requests available matching your blood type.
              Check back later!
            </Text>
            <TouchableOpacity 
              style={styles.refreshButton}
              onPress={loadRequests}
            >
              <Text style={styles.refreshButtonText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
    fontSize: 16,
  },
  list: {
    padding: 15,
  },
  requestCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  urgencyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginLeft: 10,
  },
  urgencyText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  detailsContainer: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: "row",
    marginBottom: 8,
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    color: "#666",
    width: 100,
  },
  value: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    flex: 1,
  },
  bloodTypeText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#d32f2f",
  },
  address: {
    fontSize: 13,
    color: "#666",
    marginTop: 5,
    marginBottom: 3,
  },
  phone: {
    fontSize: 13,
    color: "#666",
    marginBottom: 5,
  },
  date: {
    fontSize: 12,
    color: "#999",
    marginTop: 5,
  },
  acceptButton: {
    backgroundColor: "#d32f2f",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  acceptButtonDisabled: {
    backgroundColor: "#999",
    opacity: 0.7,
  },
  acceptButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  refreshButton: {
    backgroundColor: "#d32f2f",
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  refreshButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});