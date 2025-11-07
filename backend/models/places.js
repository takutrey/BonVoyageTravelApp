module.exports = (sequelize, DataTypes) => {
  const Place = sequelize.define(
    "places",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
      },
      city: {
        type: DataTypes.STRING,
      },
      province: {
        type: DataTypes.STRING,
      },
      country: {
        type: DataTypes.STRING,
      },
      location: {
        type: DataTypes.GEOGRAPHY("POINT", 4326),
      },
      image: {
        type: DataTypes.STRING,
      },
      placeId: {
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      freezeTableName: true,
      timestamps: true,
    }
  );

  return Place;
};
