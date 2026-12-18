import { parseResponse } from "../../utils/api";
import {
  startLoading,
  addTest,
  updateTest,
  deleteTest,
  getTestsList,
} from "../../features/tests/testsSlice";

// add a new test
export const addItem = (dispatch, itemInfos, setAddUpdate) => {
  if (!itemInfos.testDate || !itemInfos.disease) {
    window.alert("Please provide all fields!");
  } else {
    dispatch(startLoading());

    fetch("/api/tests", {
      method: "POST",
      body: JSON.stringify(itemInfos),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((test) => dispatch(addTest(test)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getTestsList());
      });

    setAddUpdate({ type: "" });
  }
};

// update a test
export const updateItem = (dispatch, id, itemInfos, setAddUpdate) => {
  if (!itemInfos.testDate || !itemInfos.disease) {
    window.alert("Please provide all fields!");
  } else {
    dispatch(startLoading());

    fetch(`/api/tests/${id}`, {
      method: "PATCH",
      body: JSON.stringify(itemInfos),
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((test) => dispatch(updateTest(test)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getTestsList());
      });

    setAddUpdate({ type: "" });
  }
};

// delete a test
export const deleteItem = (dispatch, id) => {
  if (window.confirm("You sure you wan to delete this medical test")) {
    dispatch(startLoading());

    fetch(`/api/tests/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then(parseResponse)
      .then((test) => dispatch(deleteTest(test)))
      .catch((err) => {
        window.alert(err.message);
        dispatch(getTestsList());
      });
  }
};

const fetchFeilds = (arabicFieldName) => {
  switch (arabicFieldName) {
    case "Date of examination":
      return "testDate";
    case "Disease name":
      return "disease";
    default:
      return "";
  }
};

// filter and order the testList
export const filterAndOrder = (
  testsList,
  filterByField,
  filterByValue,
  orderByValue
) => {
  let newTestList = [...testsList];

  if (filterByField) {
    newTestList = newTestList.filter((test) =>
      String(test[fetchFeilds(filterByField)]).includes(filterByValue)
    );
  }

  if (orderByValue) {
    newTestList.sort((test1, test2) =>
      test1[fetchFeilds(orderByValue)] > test2[fetchFeilds(orderByValue)]
        ? 1
        : test1[fetchFeilds(orderByValue)] < test2[fetchFeilds(orderByValue)]
        ? -1
        : 0
    );
  }

  return newTestList;
};
