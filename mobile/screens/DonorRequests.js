import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert, RefreshControl
} from "react-native";
import axios from "axios";

export default function DonorRequests() {
  const [requests, setRequests] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const res = await axios.get("http://192.168.1.10:5000/api/donor/requests");
      setRequests(res.data);
    } catch (error) {
      Alert.alert("Error", "Failed to load requests");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const acceptRequest = async (requestId) => {
    Alert.alert(
      "Accept Request",
      "Are you sure you want to accept this blood request?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Accept",
          onPress: async () => {
            try {
              await axios.post(`http://192.168.1.10:5000/api/donor/accept-request/${requestId}`);
              Alert.alert("Success", "Request accepted successfully");
              loadRequests();
            } catch (error) {
              Alert.alert("Error", "Failed to accept request");
            }
          }
        }
      ]
    );
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'emergency': return '#d32f2f';
      case 'urgent': return '#f57c00';
      default: return '#388e3c';
    }
  };

  const renderRequest = ({ item }) => (
    <View style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <Text style={styles.hospitalName}>{item.hospital_name}</Text>
        <View style={[styles.urgencyBadge, { backgroundColor: getUrgencyColor(item.urgency) }]}>
          <Text style={styles.urgencyText}>{item.urgency}</Text>
        </View>
      </View>
      
      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Blood Type:</Text>
          <Text style={styles.value}>{item.blood_type}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Units Needed:</Text>
          <Text style={styles.value}>{item.units}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Patient:</Text>
          <Text style={styles.value}>{item.patient_name || 'Not specified'}</Text>
        </View>
        <Text style={styles.address}>{item.hospital_address}</Text>
        <Text style={styles.date}>
          Requested: {new Date(item.request_date).toLocaleDateString()}
        </Text>
      </View>

      <TouchableOpacity
        style={styles.acceptButton}
        onPress={() => acceptRequest(item.id)}
      >
        <Text style={styles.acceptButtonText}>Accept Request</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={requests}
        renderItem={renderRequest}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadRequests} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No blood requests available</Text>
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
  list: {
    padding: 15,
  },
  requestCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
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
    marginBottom: 5,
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
  address: {
    fontSize: 13,
    color: "#999",
    marginTop: 5,
  },
  date: {
    fontSize: 12,
    color: "#999",
    marginTop: 5,
  },
  acceptButton: {
    backgroundColor: "#d32f2f",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  acceptButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
});