import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, Alert, RefreshControl
} from "react-native";
import axios from "axios";

export default function HospitalRequests() {
  const [requests, setRequests] = useState([]);
  const [donors, setDonors] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('requests');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [requestsRes, donorsRes] = await Promise.all([
        axios.get("http://192.168.1.10:5000/api/hospital/requests"),
        axios.get("http://192.168.1.10:5000/api/hospital/donors")
      ]);
      
      setRequests(requestsRes.data);
      setDonors(donorsRes.data);
    } catch (error) {
      Alert.alert("Error", "Failed to load data");
    } finally {
      setRefreshing(false);
    }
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
        <Text style={styles.patientName}>
          {item.patient_name || 'General Request'}
        </Text>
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
          <Text style={styles.label}>Units:</Text>
          <Text style={styles.value}>{item.units}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Status:</Text>
          <View style={[styles.statusBadge, 
            { backgroundColor: item.status === 'pending' ? '#ff9800' : '#4caf50' }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.date}>
          Requested: {new Date(item.request_date).toLocaleDateString()}
        </Text>
        <Text style={styles.donorCount}>
          {item.donor_count || 0} donor(s) accepted this request
        </Text>
      </View>
    </View>
  );

  const renderDonor = ({ item }) => (
    <View style={styles.donorCard}>
      <Text style={styles.donorName}>{item.name}</Text>
      <View style={styles.donorDetails}>
        <Text style={styles.donorBlood}>Blood Type: {item.blood_type}</Text>
        <Text style={styles.donorPhone}>Phone: {item.phone}</Text>
        {item.address && <Text style={styles.donorAddress}>Address: {item.address}</Text>}
        <Text style={styles.donorDate}>
          Donation Date: {new Date(item.donation_date).toLocaleDateString()}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'requests' && styles.activeTab]}
          onPress={() => setSelectedTab('requests')}
        >
          <Text style={[styles.tabText, selectedTab === 'requests' && styles.activeTabText]}>
            Requests
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedTab === 'donors' && styles.activeTab]}
          onPress={() => setSelectedTab('donors')}
        >
          <Text style={[styles.tabText, selectedTab === 'donors' && styles.activeTabText]}>
            Donors
          </Text>
        </TouchableOpacity>
      </View>

      {selectedTab === 'requests' ? (
        <FlatList
          data={requests}
          renderItem={renderRequest}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={loadData} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No blood requests found</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={donors}
          renderItem={renderDonor}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={loadData} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No donors yet</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 5,
    margin: 15,
    borderRadius: 10,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: "#d32f2f",
  },
  tabText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "600",
  },
  activeTabText: {
    color: "#fff",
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
  patientName: {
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
    marginBottom: 5,
  },
  detailRow: {
    flexDirection: "row",
    marginBottom: 5,
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    color: "#666",
    width: 80,
  },
  value: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  date: {
    fontSize: 12,
    color: "#999",
    marginTop: 5,
  },
  donorCount: {
    fontSize: 12,
    color: "#d32f2f",
    marginTop: 5,
    fontWeight: "500",
  },
  donorCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    elevation: 2,
  },
  donorName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  donorDetails: {
    marginLeft: 5,
  },
  donorBlood: {
    fontSize: 14,
    color: "#d32f2f",
    marginBottom: 5,
    fontWeight: "500",
  },
  donorPhone: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  donorAddress: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  donorDate: {
    fontSize: 12,
    color: "#999",
    marginTop: 5,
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