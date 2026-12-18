import { parseResponse } from "../../utils/api";
import {
  startLoading,
  addBirth,
  updateBirth,
  deleteBirth,
  getBirthsList,
} from "../../features/births/birthsSlice";

// add a new birth
export const addItem = (dispatch, itemInfos, setAddUpdate) => {
  if (!itemInfos.birthDate || !itemInfos.momNumber) {
    window.alert("Please provide all fields!");
  } else {
    dispatch(startLoading());

    fetch("/api/births", {
      method: "POST",
      body: JSON.stringify(itemInfos),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((birth) => dispatch(addBirth(birth)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getBirthsList());
      });

    setAddUpdate({ type: "" });
  }
};

// update a birth
export const updateItem = (dispatch, id, itemInfos, setAddUpdate) => {
  if (!itemInfos.birthDate || !itemInfos.momNumber) {
    window.alert("Please provide all fields!");
  } else {
    dispatch(startLoading());

    fetch(`/api/births/${id}`, {
      method: "PATCH",
      body: JSON.stringify(itemInfos),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((birth) => dispatch(updateBirth(birth)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getBirthsList());
      });

    setAddUpdate({ type: "" });
  }
};

// delete a birth
export const deleteItem = (dispatch, id) => {
  if (window.confirm("You sure you wan to delete this birth")) {
    dispatch(startLoading());

    fetch(`/api/births/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((birth) => dispatch(deleteBirth(birth)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getBirthsList());
      });
  }
};

const fetchFeilds = (arabicFieldName) => {
  switch (arabicFieldName) {
    case "Date of birth":
      return "birthDate";
    case "Parent Cow Number":
      return "momNumber";
    default:
      return "";
  }
};

// filter and order the birthList
export const filterAndOrder = (
  birthsList,
  filterByField,
  filterByValue,
  orderByValue
) => {
  let newBirthList = [...birthsList];

  if (filterByField) {
    newBirthList = newBirthList.filter((birth) =>
      String(birth[fetchFeilds(filterByField)]).includes(filterByValue)
    );
  }

  if (orderByValue) {
    newBirthList.sort((birth1, birth2) =>
      birth1[fetchFeilds(orderByValue)] > birth2[fetchFeilds(orderByValue)]
        ? 1
        : birth1[fetchFeilds(orderByValue)] < birth2[fetchFeilds(orderByValue)]
        ? -1
        : 0
    );
  }

  return newBirthList;
};
