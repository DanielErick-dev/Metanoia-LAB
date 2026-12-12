import type { SituationKind } from "./types/dialogue";

export const VOICE_FILES: Record<SituationKind, string[]> = {
  cafe: ["09549397", "1249ff89", "13067445", "1fab00f2", "248caea9", "2de35440", "31a14e5c", "4064b665", "4f03896b", "4fd24186", "5f4c1298", "6a2325c7", "7dcb7bcf", "7fbf8dd8", "86c2241b", "91a9c024", "949bd719", "96a8e24f", "9a3f001e", "a317e6ab", "ac3957c4", "b4be32d1", "b780f662", "d02eae4c", "d7962047", "d9f29525", "dcaa8444", "ef6a5a84", "f4dd9815"],
  checkin: ["02c704ce", "04632a86", "07679d3e", "0e91ab9b", "0ea2598d", "14b8ef4a", "17473404", "3a7e6648", "3cafeef6", "52e21cdb", "537326c4", "5add0722", "71edbb4e", "8df56ba8", "908930d0", "9d5fa561", "b3e788bd", "bb4f07f9", "bdb20c7d", "c41d676d", "c75b4f9f", "cd0e4979", "dfc570ce", "e10aeb75", "edaef72c", "f5ebfc69", "f805843a"],
  pharmacy: [],
  interview: [],
  supermarket: ["02d49fb4", "08795cf8", "17d373fc", "1df0830b", "201fa5ff", "2e899570", "34a2e715", "373520b5", "42ee489f", "58fc7966", "6601188f", "6fd256b4", "7064b6bf", "78bbfc97", "7e51b4b8", "826fb3d0", "8497648a", "874d3080", "945aadf9", "98f379a2", "a18dacba", "a3fc288d", "b0085e0e", "bbb53c3e", "c03356ea", "d75d5668", "d779bb01", "f023c551"],
};
