import { useSelector } from "react-redux";
import { Box, Flex, Grid, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { ClipLoader as Loader } from "react-spinners";
import { GiCow } from "react-icons/gi";
import {
  LuBaby,
  LuDroplets,
  LuMilk,
  LuStethoscope,
  LuTrendingDown,
  LuTrendingUp,
} from "react-icons/lu";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  breedSplit,
  chartSeries,
  countSince,
  productionTrend,
  recentActivity,
} from "../../features/dashboard/stats";

const BRAND = "#00a7e0";
const BREED_COLORS = ["#00a7e0", "#14b8a6", "#6366f1", "#f59e0b"];
const ACTIVITY = {
  milk: { icon: LuDroplets, color: "#00a7e0", bg: "#e0f4fb" },
  birth: { icon: LuBaby, color: "#0d9488", bg: "#ccfbf1" },
  health: { icon: LuStethoscope, color: "#d97706", bg: "#fef3c7" },
};

const Card = ({ children, ...props }) => (
  <Box bg="white" borderRadius="2xl" boxShadow="0 1px 3px rgba(15,23,42,.08), 0 8px 24px rgba(15,23,42,.06)" p="2.4rem" {...props}>
    {children}
  </Box>
);

const KpiCard = ({ icon: Icon, label, value, unit, hint, trend }) => (
  <Card>
    <Flex justify="space-between" align="flex-start">
      <Text fontSize="1.4rem" fontWeight="500" color="gray.500">
        {label}
      </Text>
      <Flex boxSize="4rem" align="center" justify="center" borderRadius="xl" bg="#e0f4fb" color={BRAND}>
        <Icon size={20} />
      </Flex>
    </Flex>
    <HStack spacing="0.6rem" align="baseline" mt="1.2rem">
      <Text fontSize="3.4rem" fontWeight="600" color="gray.800" lineHeight="1">
        {value}
      </Text>
      {unit && (
        <Text fontSize="1.6rem" color="gray.500">
          {unit}
        </Text>
      )}
    </HStack>
    <HStack spacing="0.6rem" mt="1rem" fontSize="1.3rem">
      {trend !== null && trend !== undefined && (
        <HStack spacing="0.3rem" color={trend >= 0 ? "green.500" : "red.500"} fontWeight="600">
          {trend >= 0 ? <LuTrendingUp /> : <LuTrendingDown />}
          <Text>{`${trend >= 0 ? "+" : ""}${trend.toFixed(1)}%`}</Text>
        </HStack>
      )}
      <Text color="gray.500">{hint}</Text>
    </HStack>
  </Card>
);

const ChartTooltip = ({ active, payload }) =>
  active && payload?.length ? (
    <Box bg="gray.800" color="white" px="1.2rem" py="0.8rem" borderRadius="lg" fontSize="1.3rem">
      <Text opacity="0.7">{payload[0].payload.date}</Text>
      <Text fontWeight="600">{`${payload[0].value.toLocaleString("en-US")} L`}</Text>
    </Box>
  ) : null;

const Dashboard = () => {
  const { cowsList, isLoading: cowsLoading } = useSelector((state) => state.cows);
  const { productionsList, isLoading: milkLoading } = useSelector((state) => state.productions);
  const { birthsList = [] } = useSelector((state) => state.births);
  const { testsList = [] } = useSelector((state) => state.tests);

  if (cowsLoading || milkLoading) {
    return (
      <Flex justify="center" align="center" h="40rem">
        <Loader size={70} color="#777777" />
      </Flex>
    );
  }

  const cows = cowsList || [];
  const productions = productionsList || [];
  const trend = productionTrend(productions, 7);
  const series = chartSeries(productions, 30);
  const breeds = breedSplit(cows);
  const activity = recentActivity({ births: birthsList, tests: testsList, productions });
  // Round the chart's range to whole hundreds so the axis reads 1,600 / 1,700 / ...
  const liters = series.map((p) => p.liters);
  const yDomain = liters.length
    ? [Math.floor((Math.min(...liters) - 50) / 100) * 100, Math.ceil((Math.max(...liters) + 50) / 100) * 100]
    : [0, 100];

  return (
    <Box py="3rem">
      <Flex justify="space-between" align="flex-end" wrap="wrap" gap="1rem" mb="2.4rem">
        <Box>
          <Text fontSize="1.4rem" fontWeight="600" color={BRAND} letterSpacing="0.08em" textTransform="uppercase">
            Farm overview
          </Text>
          <Heading as="h1" fontSize="3.6rem" fontWeight="600" color="gray.800">
            Dashboard
          </Heading>
        </Box>
        <Text fontSize="1.4rem" color="gray.500">
          {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </Text>
      </Flex>

      <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(4, 1fr)" }} gap="2rem">
        <KpiCard
          icon={GiCow}
          label="Herd size"
          value={cows.length}
          unit="cows"
          hint={breeds.map((b) => `${b.value} ${b.name}`).join(" · ") || "No cows yet"}
        />
        <KpiCard
          icon={LuMilk}
          label="Average daily milk"
          value={trend.average.toLocaleString("en-US")}
          unit="L"
          trend={trend.change}
          hint="last 7 records"
        />
        <KpiCard icon={LuBaby} label="Births" value={countSince(birthsList, "birthDate", 30)} hint="in the last 30 days" />
        <KpiCard
          icon={LuStethoscope}
          label="Health checks"
          value={countSince(testsList, "testDate", 30)}
          hint="in the last 30 days"
        />
      </Grid>

      <Grid templateColumns={{ base: "1fr", lg: "2fr 1fr" }} gap="2rem" mt="2rem">
        <Card>
          <Flex justify="space-between" align="baseline" mb="1.6rem">
            <Box>
              <Text fontSize="1.8rem" fontWeight="600" color="gray.800">
                Milk production
              </Text>
              <Text fontSize="1.3rem" color="gray.500">
                Liters per day, last {series.length} records
              </Text>
            </Box>
            <Text fontSize="1.4rem" fontWeight="600" color={BRAND}>
              {`${trend.total.toLocaleString("en-US")} L in the last 7 records`}
            </Text>
          </Flex>
          <Box h="28rem">
            {series.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="milkFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={BRAND} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eef2f6" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#94a3b8" }} tickLine={false} axisLine={false} minTickGap={16} />
                  <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} tickLine={false} axisLine={false} width={52} domain={yDomain} tickCount={5} allowDecimals={false} tickFormatter={(v) => v.toLocaleString("en-US")} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="liters" stroke={BRAND} strokeWidth={2.5} fill="url(#milkFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <Flex h="100%" align="center" justify="center" color="gray.400" fontSize="1.5rem">
                Add milk productions to see the trend
              </Flex>
            )}
          </Box>
        </Card>

        <Card>
          <Text fontSize="1.8rem" fontWeight="600" color="gray.800">
            Herd by breed
          </Text>
          <Box h="18rem" mt="1rem">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={breeds} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={3} stroke="none">
                  {breeds.map((entry, index) => (
                    <Cell key={entry.name} fill={BREED_COLORS[index % BREED_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </Box>
          <VStack align="stretch" spacing="0.8rem" mt="1.2rem">
            {breeds.map((breed, index) => (
              <Flex key={breed.name} justify="space-between" fontSize="1.4rem">
                <HStack>
                  <Box boxSize="1rem" borderRadius="full" bg={BREED_COLORS[index % BREED_COLORS.length]} />
                  <Text color="gray.600">{breed.name}</Text>
                </HStack>
                <Text fontWeight="600" color="gray.800">
                  {`${breed.value} · ${Math.round((breed.value / cows.length) * 100)}%`}
                </Text>
              </Flex>
            ))}
          </VStack>
        </Card>
      </Grid>

      <Card mt="2rem">
        <Text fontSize="1.8rem" fontWeight="600" color="gray.800" mb="1.2rem">
          Recent activity
        </Text>
        {activity.length ? (
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }} gap="1.2rem">
            {activity.map((event, index) => {
              const { icon: Icon, color, bg } = ACTIVITY[event.type];
              return (
                <HStack key={index} spacing="1.2rem" p="1.2rem" borderRadius="xl" border="1px solid" borderColor="gray.100">
                  <Flex boxSize="3.6rem" flexShrink={0} align="center" justify="center" borderRadius="lg" bg={bg} color={color}>
                    <Icon size={18} />
                  </Flex>
                  <Box minW={0}>
                    <Text fontSize="1.4rem" fontWeight="500" color="gray.800" noOfLines={1}>
                      {event.text}
                    </Text>
                    <Text fontSize="1.2rem" color="gray.500">
                      {event.date}
                    </Text>
                  </Box>
                </HStack>
              );
            })}
          </Grid>
        ) : (
          <Text fontSize="1.4rem" color="gray.400">
            No activity yet
          </Text>
        )}
      </Card>
    </Box>
  );
};

export default Dashboard;
