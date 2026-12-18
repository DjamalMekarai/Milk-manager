import { parseResponse } from "../../utils/api";
import {
  startLoading,
  addCow,
  updateCow,
  deleteCow,
  getCowsList,
} from "../../features/cows/cowsSlice";

// add a new cow
export const addItem = (dispatch, itemInfos, setAddUpdate) => {
  if (!itemInfos.number || !itemInfos.entryDate || !itemInfos.race) {
    window.alert("Please provide all fields!");
  } else {
    dispatch(startLoading());

    fetch("/api/cows", {
      method: "POST",
      body: JSON.stringify(itemInfos),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((cow) => dispatch(addCow(cow)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getCowsList());
      });

    setAddUpdate({ type: "" });
  }
};

// update a cow
export const updateItem = (dispatch, id, itemInfos, setAddUpdate) => {
  if (!itemInfos.number || !itemInfos.entryDate || !itemInfos.race) {
    window.alert("Please provide all fields!");
  } else {
    dispatch(startLoading());

    fetch(`/api/cows/${id}`, {
      method: "PATCH",
      body: JSON.stringify(itemInfos),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((cow) => dispatch(updateCow(cow)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getCowsList());
      });

    setAddUpdate({ type: "" });
  }
};

// delete a cow
export const deleteItem = (dispatch, id) => {
  if (window.confirm("You sure you wan to delete this cow")) {
    dispatch(startLoading());

    fetch(`/api/cows/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((cow) => dispatch(deleteCow(cow)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getCowsList());
      });
  }
};

const fetchFeilds = (arabicFieldName) => {
  switch (arabicFieldName) {
    case "Cow ID":
      return "number";
    case "Entry date":
      return "entryDate";
    case "Race":
      return "race";
    default:
      return "";
  }
};

// filter and order the cowList
export const filterAndOrder = (
  cowsList,
  filterByField,
  filterByValue,
  orderByValue
) => {
  let newCowList = [...cowsList];

  if (filterByField) {
    newCowList = newCowList.filter((cow) =>
      String(cow[fetchFeilds(filterByField)]).includes(filterByValue)
    );
  }

  if (orderByValue) {
    newCowList.sort((cow1, cow2) =>
      cow1[fetchFeilds(orderByValue)] > cow2[fetchFeilds(orderByValue)]
        ? 1
        : cow1[fetchFeilds(orderByValue)] < cow2[fetchFeilds(orderByValue)]
        ? -1
        : 0
    );
  }

  return newCowList;
};
