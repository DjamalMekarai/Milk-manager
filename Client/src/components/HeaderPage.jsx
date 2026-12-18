import OptionsInput from "./OptionsInput";
import DateInput from "./DateInput";
import TextInput from "./TextInput";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import { LuDownload } from "react-icons/lu";
import { exportCsv } from "../utils/exportCsv";

const HeaderPage = ({
  textBtn,
  fields,
  fieldsParameters,
  orderByValue,
  setOrderByValue,
  filterByField,
  setFilterByField,
  filterByValue,
  setFilterByValue,
  addItem,
  exportName,
  exportItems = [],
}) => {
  const generateInput = (field) => {
    switch (fieldsParameters[field].type) {
      case "text":
        return (
          <TextInput
            textValue={filterByValue}
            setTextValue={setFilterByValue}
            placeholder={`enter ${field} ...`}
          />
        );
      case "date":
        return (
          <DateInput
            dateValue={filterByValue}
            setDateValue={setFilterByValue}
          />
        );
      case "options":
        return (
          <OptionsInput
            options={fieldsParameters[field].options}
            optionValue={filterByValue}
            setOptionValue={setFilterByValue}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Box
      className="header-page"
      display="flex"
      alignItems="flex-end"
      justifyContent="space-between"
      flexWrap="wrap"
      gap="1rem"
    >
      <Box className="inputs" display="flex" alignItems="flex-end" gap="2rem">
        <Box
          className="filter-by"
          display="flex"
          alignItems="flex-end"
          gap="2rem"
        >
          <Box className="field" width="18rem" mx="50px">
            <Text
              color="#333333"
              display="inline-block"
              fontWeight="500"
              marginBottom="1rem"
            >
              Sort by
            </Text>
            <OptionsInput
              options={fields}
              optionValue={orderByValue}
              setOptionValue={setOrderByValue}
            />
          </Box>
        </Box>

        <Box
          className="filter-by"
          display="flex"
          alignItems="flex-end"
          gap="2rem"
        >
          <Box className="field" width="18rem" mx="50px">
            <Text
              display="inline-block"
              fontWeight="500"
              color="#333333"
              marginBottom="1rem"
            >
              Filter by
            </Text>

            <OptionsInput
              options={fields}
              optionValue={filterByField}
              setOptionValue={(field) => {
                setFilterByField(field);
                setFilterByValue("");
              }}
            />
          </Box>
          {filterByField ? generateInput(filterByField) : null}
        </Box>
      </Box>
      <Flex gap="1.2rem" align="center">
      {exportName && (
        <Button
          height="35px"
          my="12px"
          fontSize="14px"
          variant="outline"
          bg="white"
          borderColor="hsl(191, 87%, 50%)"
          color="hsl(191, 87%, 40%)"
          borderRadius="md"
          fontWeight="600"
          leftIcon={<LuDownload />}
          isDisabled={!exportItems.length}
          onClick={() => exportCsv(exportName, exportItems)}
        >
          Export CSV
        </Button>
      )}
      <Button
        height="35px"
        my="12px"
        color="white"
        fontSize="14px"
        width="220px"
        bg="hsl(191, 87%, 50%)"
        boxShadow="0 3px #1BB6D9"
        _hover={{ backgroundColor: "#1BB6D9" }}
        borderRadius="md"
        fontWeight="600"
        onClick={addItem}
      >
        {textBtn}
      </Button>
      </Flex>
    </Box>
  );
};

export default HeaderPage;
