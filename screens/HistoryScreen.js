import AsyncStorage from '@react-native-async-storage/async-storage';
import { FlashList } from '@shopify/flash-list';
import React, { useEffect, useState, useRef } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import dayjs from 'dayjs';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import ViewShot from 'react-native-view-shot';
import Share from 'react-native-share';
import Feather from '@expo/vector-icons/Feather';
import { asyncStorage } from 'reactotron-react-native';
import DeviceInfo from 'react-native-device-info';
import { useTheme } from "@/App/ThemeContext";
import { useLanguage } from "@/LanguageContext";
export default function HistoryScreen() {
  const { theme } = useTheme();
  const colors = theme.colors;
  const version = DeviceInfo.getVersion();
  const { t } = useLanguage();
  const [expandedId, setExpandedId] = useState(null);
  const [history, setHistory] = useState([]);

  const viewShotRefs = useRef({});

  useEffect(() => {
    loadHistory();
  }, []);

  const deleteItem = async (id) => {
    console.log("Silinir:", id);

    const newHistory = history.filter(item => item.id !== id);

    setHistory(newHistory);

    await AsyncStorage.setItem("history", JSON.stringify(newHistory));
  };

  const loadHistory = async () => {
    try {
      const data = await AsyncStorage.getItem("history");
      if (data) {
        setHistory(JSON.parse(data));
      }
    } catch (e) {
      console.log(e);
    }
  };

  const handleShare = async (id, e) => {
    e.stopPropagation();

    try {
      setExpandedId(id);

      await new Promise(resolve => setTimeout(resolve, 300));

      if (viewShotRefs.current[id]) {
        const uri = await viewShotRefs.current[id].capture();

        await Share.open({
          title: "Qəbz Analizi",
          url: uri,
          type: "image/png",
          failOnCancel: false,
        });
      }
    } catch (error) {
      console.log("Paylaşma xətası:", error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}> 
      <Text style={[styles.versionText, { color: colors.muted }]}>{t?.version} {version}</Text>
      <View style={styles.versionContainer}>

      </View>
      <FlashList
        data={history}
        estimatedItemSize={180}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ViewShot
            ref={(el) => (viewShotRefs.current[item.id] = el)}
            options={{ format: 'png', quality: 0.9 }}
            style={[styles.cardWrapper, { backgroundColor: colors.background }]}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.card, { backgroundColor: colors.surface }]}
              onPress={() =>
                setExpandedId(
                  expandedId === item.id ? null : item.id
                )
              }
            >
              <View style={styles.topSection}>
                <Image
                  source={{ uri: item.image }}
                  style={styles.image}
                />
                <View>
                  <TouchableOpacity
                    onPress={() => deleteItem(item.id)}>
                    <Feather
                      name="trash"
                      size={24}
                      color="white"
                      style={{
                        marginTop: 130,
                        marginLeft: -80
                      }} />
                  </TouchableOpacity>
                </View>
                <View style={styles.infoContainer}>
                  <Text style={[styles.date, { backgroundColor: theme.mode === 'dark' ? '#0a3321' : '#d1d5db', color: colors.primary }] }>
                    {dayjs(item.createdAt).format("DD.MM.YYYY")}
                    {"\n"}
                    {dayjs(item.createdAt).format("HH:mm")}
                  </Text>
                  <View style={styles.arrowContainer}>
                    <Ionicons
                      name={expandedId === item.id ? "chevron-up" : "chevron-down"}
                      size={26}
                      color={colors.primary}
                    />
                  </View>

                  <Text style={[styles.title, { color: colors.text }] }>
                    {t.Average} {t.Price}
                  </Text>

                  <Text style={[styles.originalPrice, { color: colors.text }] }>
                    ${item.avgOriginal}
                  </Text>

                  <Text style={[styles.discountTitle, { color: colors.primary }] }>
                    {t.Discounted} {t.Average}
                  </Text>

                  <View style={styles.discountRowContainer}>
                    <Text style={styles.discountPrice}>
                      ${item.avgDiscounted}
                    </Text>

                    <TouchableOpacity
                      onPress={(e) => handleShare(item.id, e)}
                      style={styles.shareTouchTarget}
                    >
                      <FontAwesome name="share" size={24} color="white" style={styles.shareButton} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              {expandedId === item.id && (
                <View style={styles.accordion}>
                  <View style={styles.tableHeader}>
                    <Text style={styles.headerCode}>{t?.Code}</Text>
                    <Text style={styles.headerName}>{t?.Product}</Text>
                    <Text style={styles.headerPrice}>{t?.Price}</Text>
                    <Text style={styles.headerDiscount}>D/P</Text>
                  </View>

                  {item.products?.map((product, index) => (
                    <View
                      key={index}
                      style={styles.productRow}
                    >
                      <Text style={styles.code} numberOfLines={1} adjustsFontSizeToFit>
                        {product.code}
                      </Text>

                      <Text
                        style={styles.name}
                        numberOfLines={1}
                      >
                        {product.name}
                      </Text>

                      <Text style={styles.price}>
                        ${product.original_price}
                      </Text>

                      <Text style={styles.discount}>
                        ${product.discounted_price}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </TouchableOpacity>
          </ViewShot>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  versionContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },

  versionText: {
    fontSize: 12,
    color: '#888',
  },
  listContent: {
    paddingVertical: 10,
  },
  cardWrapper: {
    backgroundColor: '#121212',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#1e1e1e',
    borderRadius: 16,
    padding: 16,
  },
  topSection: {
    flexDirection: 'row',
  },
  image: {
    width: 90,
    height: 110,
    borderRadius: 12,
  },
  infoContainer: {
    flex: 1,
    paddingLeft: 16,
    position: 'relative',
  },
  date: {
    color: '#10B981',
    backgroundColor: '#0a3321',
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  arrowContainer: {
    position: 'absolute',
    right: 0,
    top: 10,
  },
  title: {
    color: '#aaa',
    fontSize: 13,
    marginTop: 8,
  },
  originalPrice: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  discountTitle: {
    color: '#10B981',
    fontSize: 13,
    marginTop: 6,
  },
  discountRowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  discountPrice: {
    color: '#10B981',
    fontSize: 22,
    fontWeight: 'bold',
  },
  shareTouchTarget: {
    padding: 8,
  },
  shareButton: {
    opacity: 0.8,
  },
  accordion: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2c2c2c',
    paddingTop: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  headerCode: { color: '#666', flex: 1.5 },
  headerName: { color: '#666', flex: 3 },
  headerPrice: { color: '#666', flex: 1, textAlign: 'right' },
  headerDiscount: { color: '#666', flex: 1, textAlign: 'right' },
  productRow: {
    flexDirection: 'row',
    paddingVertical: 6,
  },
  code: { color: '#aaa', flex: 1.5 },
  name: { color: '#fff', flex: 3 },
  price: { color: '#fff', flex: 1, textAlign: 'right' },
  discount: { color: '#10B981', flex: 1, textAlign: 'right' },
});