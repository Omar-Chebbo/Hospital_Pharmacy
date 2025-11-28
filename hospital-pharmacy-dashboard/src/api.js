import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  // Custom serializer so arrays become: ?years=2019&years=2022&...
  paramsSerializer: {
    serialize: (params) => {
      const search = new URLSearchParams();

      Object.entries(params || {}).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") return;

        if (Array.isArray(value)) {
          // Repeat the key once for each value: years=2019&years=2022
          value.forEach((v) => {
            if (v !== undefined && v !== null && v !== "") {
              search.append(key, v);
            }
          });
        } else {
          search.append(key, value);
        }
      });

      return search.toString();
    },
  },
});

export default API;
